import { Router, type IRouter } from "express";
import { db, masjidRoomsTable, reflectionsTable } from "@workspace/db";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  CreateRoomBody,
  GetRoomParams,
  UpdateRoomStateParams,
  UpdateRoomStateBody,
  ListReflectionsParams,
  CreateReflectionParams,
  CreateReflectionBody,
  AppreciateReflectionParams,
  ReportReflectionParams,
} from "@workspace/api-zod";
import { getChapters, getSingleVerse } from "../lib/quran-api";
import { checkCommunitySafety, validateOfficialDonationBundle } from "../lib/moderation";

const router: IRouter = Router();

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function serializeRoom(row: typeof masjidRoomsTable.$inferSelect) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    masjidLocation: row.masjidLocation,
    country: row.country,
    imamName: row.imamName,
    officialDonationUrl: row.officialDonationUrl ?? null,
    charityAuthority: row.charityAuthority ?? null,
    charityRegistrationNumber: row.charityRegistrationNumber ?? null,
    officialRegistryUrl: row.officialRegistryUrl ?? null,
    audioSharingEnabled: row.audioSharingEnabled,
    chapterId: row.chapterId,
    verseNumber: row.verseNumber,
    verseKey: row.verseKey,
    rakat: row.rakat,
    totalRakats: row.totalRakats,
    posture: row.posture,
    activeListeners: row.activeListeners,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializeReflection(row: typeof reflectionsTable.$inferSelect) {
  return {
    id: row.id,
    roomCode: row.roomCode,
    authorName: row.authorName,
    verseKey: row.verseKey,
    body: row.body,
    tag: row.tag,
    ameenCount: row.ameenCount,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/rooms", async (req, res) => {
  try {
    const rooms = await db
      .select()
      .from(masjidRoomsTable)
      .orderBy(desc(masjidRoomsTable.activeListeners), desc(masjidRoomsTable.updatedAt));
    res.json(rooms.map(serializeRoom));
  } catch (err) {
    req.log.error({ err }, "Failed to list masjid rooms");
    res.status(500).json({ error: "Failed to list rooms" });
  }
});

router.post("/rooms", async (req, res) => {
  const parsed = CreateRoomBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid room details" });
    return;
  }

  const safety = checkCommunitySafety([
    parsed.data.name,
    parsed.data.masjidLocation,
    parsed.data.country,
    parsed.data.imamName,
    parsed.data.charityAuthority,
    parsed.data.charityRegistrationNumber,
  ]);
  if (!safety.safe) {
    res.status(400).json({ error: safety.reason });
    return;
  }

  const donationCheck = validateOfficialDonationBundle({
    officialDonationUrl: parsed.data.officialDonationUrl,
    charityAuthority: parsed.data.charityAuthority,
    charityRegistrationNumber: parsed.data.charityRegistrationNumber,
    officialRegistryUrl: parsed.data.officialRegistryUrl,
  });
  if (!donationCheck.valid) {
    res.status(400).json({ error: donationCheck.reason });
    return;
  }

  try {
    const code = generateRoomCode();
    const chapterId = parsed.data.chapterId ?? 1;
    const totalRakats = parsed.data.totalRakats ?? 8;
    const [created] = await db
      .insert(masjidRoomsTable)
      .values({
        code,
        name: parsed.data.name.trim(),
        masjidLocation: parsed.data.masjidLocation.trim(),
        country: parsed.data.country?.trim() || "United Kingdom",
        imamName: parsed.data.imamName?.trim() || "Lead Reciter",
        officialDonationUrl: donationCheck.normalizedDonationUrl,
        charityAuthority: donationCheck.normalizedAuthority,
        charityRegistrationNumber: donationCheck.normalizedRegNumber,
        officialRegistryUrl: donationCheck.normalizedRegistryUrl,
        audioSharingEnabled: parsed.data.audioSharingEnabled ?? true,
        chapterId,
        verseNumber: 1,
        verseKey: `${chapterId}:1`,
        rakat: 1,
        totalRakats,
        posture: "qiyam",
        activeListeners: 1,
      })
      .returning();

    res.status(201).json(serializeRoom(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create masjid room");
    res.status(500).json({ error: "Failed to create room" });
  }
});

router.get("/rooms/:code", async (req, res) => {
  const parsed = GetRoomParams.safeParse({ code: req.params.code });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid room code" });
    return;
  }

  const normalizedCode = parsed.data.code.toUpperCase();
  try {
    const [room] = await db
      .select()
      .from(masjidRoomsTable)
      .where(eq(masjidRoomsTable.code, normalizedCode));

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    const [currentVerse, reflections] = await Promise.all([
      getSingleVerse(room.chapterId, room.verseNumber),
      db
        .select()
        .from(reflectionsTable)
        .where(
          and(
            eq(reflectionsTable.roomCode, normalizedCode),
            eq(reflectionsTable.flagged, false),
          ),
        )
        .orderBy(desc(reflectionsTable.createdAt)),
    ]);

    res.json({
      room: serializeRoom(room),
      currentVerse,
      reflections: reflections.map(serializeReflection),
    });
  } catch (err) {
    req.log.error({ err, code: normalizedCode }, "Failed to load room details");
    res.status(500).json({ error: "Failed to load room details" });
  }
});

router.patch("/rooms/:code/state", async (req, res) => {
  const paramsParsed = UpdateRoomStateParams.safeParse({ code: req.params.code });
  const bodyParsed = UpdateRoomStateBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid room state update" });
    return;
  }

  const normalizedCode = paramsParsed.data.code.toUpperCase();
  try {
    const [existing] = await db
      .select()
      .from(masjidRoomsTable)
      .where(eq(masjidRoomsTable.code, normalizedCode));

    if (!existing) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    const data = bodyParsed.data;
    const moving = data.chapterId !== undefined || data.verseNumber !== undefined;
    const nextChapterId = data.chapterId ?? existing.chapterId;
    const nextVerseNumber =
      data.verseNumber ?? (data.chapterId !== undefined ? 1 : existing.verseNumber);

    if (moving) {
      const chapter = (await getChapters()).find((c) => c.id === nextChapterId);
      if (!chapter || nextVerseNumber > chapter.versesCount) {
        res.status(400).json({ error: "Ayah outside the selected chapter" });
        return;
      }
    }

    const [updated] = await db
      .update(masjidRoomsTable)
      .set({
        ...(moving
          ? {
              chapterId: nextChapterId,
              verseNumber: nextVerseNumber,
              verseKey: `${nextChapterId}:${nextVerseNumber}`,
            }
          : {}),
        ...(data.posture !== undefined ? { posture: data.posture } : {}),
        ...(data.totalRakats !== undefined ? { totalRakats: data.totalRakats } : {}),
        ...(data.rakat !== undefined || data.totalRakats !== undefined
          ? {
              rakat: sql`least(${data.rakat ?? masjidRoomsTable.rakat}::integer, ${data.totalRakats ?? masjidRoomsTable.totalRakats}::integer)`,
            }
          : {}),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(masjidRoomsTable.code, normalizedCode),
          data.chapterId === undefined && moving
            ? eq(masjidRoomsTable.chapterId, existing.chapterId)
            : undefined,
        ),
      )
      .returning();

    if (!updated) {
      res.status(409).json({ error: "Room state changed; retry the update" });
      return;
    }

    res.json(serializeRoom(updated));
  } catch (err) {
    req.log.error({ err, code: normalizedCode }, "Failed to update room state");
    res.status(500).json({ error: "Failed to update room state" });
  }
});

router.get("/rooms/:code/reflections", async (req, res) => {
  const parsed = ListReflectionsParams.safeParse({ code: req.params.code });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid room code" });
    return;
  }

  const normalizedCode = parsed.data.code.toUpperCase();
  try {
    const reflections = await db
      .select()
      .from(reflectionsTable)
      .where(
        and(
          eq(reflectionsTable.roomCode, normalizedCode),
          eq(reflectionsTable.flagged, false),
        ),
      )
      .orderBy(desc(reflectionsTable.createdAt));
    res.json(reflections.map(serializeReflection));
  } catch (err) {
    req.log.error({ err, code: normalizedCode }, "Failed to list reflections");
    res.status(500).json({ error: "Failed to list reflections" });
  }
});

router.post("/rooms/:code/reflections", async (req, res) => {
  const paramsParsed = CreateReflectionParams.safeParse({ code: req.params.code });
  const bodyParsed = CreateReflectionBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid reflection input" });
    return;
  }

  const safety = checkCommunitySafety([bodyParsed.data.authorName, bodyParsed.data.body]);
  if (!safety.safe) {
    res.status(400).json({ error: safety.reason });
    return;
  }

  const normalizedCode = paramsParsed.data.code.toUpperCase();
  try {
    const [room] = await db
      .select()
      .from(masjidRoomsTable)
      .where(eq(masjidRoomsTable.code, normalizedCode));

    if (!room) {
      res.status(404).json({ error: "Room not found" });
      return;
    }

    const [created] = await db
      .insert(reflectionsTable)
      .values({
        roomCode: normalizedCode,
        authorName: bodyParsed.data.authorName.trim(),
        verseKey: bodyParsed.data.verseKey.trim(),
        body: bodyParsed.data.body.trim(),
        tag: bodyParsed.data.tag,
        ameenCount: 1,
        flagged: false,
      })
      .returning();

    res.status(201).json(serializeReflection(created));
  } catch (err) {
    req.log.error({ err, code: normalizedCode }, "Failed to create reflection");
    res.status(500).json({ error: "Failed to post reflection" });
  }
});

router.post("/reflections/:id/ameen", async (req, res) => {
  const parsed = AppreciateReflectionParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid reflection id" });
    return;
  }

  try {
    const [updated] = await db
      .update(reflectionsTable)
      .set({
        ameenCount: sql`${reflectionsTable.ameenCount} + 1`,
      })
      .where(eq(reflectionsTable.id, parsed.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Reflection not found" });
      return;
    }

    res.json(serializeReflection(updated));
  } catch (err) {
    req.log.error({ err, id: parsed.data.id }, "Failed to increment ameen count");
    res.status(500).json({ error: "Failed to appreciate reflection" });
  }
});

router.post("/reflections/:id/report", async (req, res) => {
  const parsed = ReportReflectionParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid reflection id" });
    return;
  }

  try {
    const [updated] = await db
      .update(reflectionsTable)
      .set({ flagged: true })
      .where(eq(reflectionsTable.id, parsed.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Reflection not found" });
      return;
    }

    req.log.warn({ reflectionId: parsed.data.id, roomCode: updated.roomCode }, "Reflection flagged by community safety report");
    res.json({ status: "flagged" });
  } catch (err) {
    req.log.error({ err, id: parsed.data.id }, "Failed to report reflection");
    res.status(500).json({ error: "Failed to report reflection" });
  }
});

export default router;
