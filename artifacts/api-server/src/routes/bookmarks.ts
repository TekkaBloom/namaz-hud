import { Router, type IRouter } from "express";
import { db, bookmarksTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateBookmarkBody, DeleteBookmarkParams } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeBookmark(row: typeof bookmarksTable.$inferSelect) {
  return {
    id: row.id,
    verseKey: row.verseKey,
    chapterName: row.chapterName,
    textUthmani: row.textUthmani,
    translation: row.translation,
    note: row.note ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/bookmarks", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(bookmarksTable)
      .orderBy(desc(bookmarksTable.createdAt));
    res.json(rows.map(serializeBookmark));
  } catch (err) {
    req.log.error({ err }, "Failed to list bookmarks");
    res.status(500).json({ error: "Failed to list bookmarks" });
  }
});

router.post("/bookmarks", async (req, res) => {
  const parsed = CreateBookmarkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid bookmark payload" });
    return;
  }

  try {
    const [created] = await db
      .insert(bookmarksTable)
      .values({
        verseKey: parsed.data.verseKey.trim(),
        chapterName: parsed.data.chapterName.trim(),
        textUthmani: parsed.data.textUthmani.trim(),
        translation: parsed.data.translation.trim(),
        note: parsed.data.note?.trim() || null,
      })
      .returning();

    res.status(201).json(serializeBookmark(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create bookmark");
    res.status(500).json({ error: "Failed to save bookmark" });
  }
});

router.delete("/bookmarks/:id", async (req, res) => {
  const parsed = DeleteBookmarkParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid bookmark id" });
    return;
  }

  try {
    const [deleted] = await db
      .delete(bookmarksTable)
      .where(eq(bookmarksTable.id, parsed.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Bookmark not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    req.log.error({ err, id: parsed.data.id }, "Failed to delete bookmark");
    res.status(500).json({ error: "Failed to delete bookmark" });
  }
});

export default router;
