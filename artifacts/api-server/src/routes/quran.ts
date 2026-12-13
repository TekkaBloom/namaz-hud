import { Router, type IRouter } from "express";
import {
  GetChapterVersesParams,
  GetChapterVersesByTranslationParams,
  MatchRecitationBody,
} from "@workspace/api-zod";
import {
  DEMO_PRESETS,
  TRANSLITERATION_ID,
  TRANSLATION_OPTIONS,
  getChapters,
  getChapterVerses,
  getQuranApiStatusInfo,
  matchArabicRecitation,
} from "../lib/quran-api";

const router: IRouter = Router();

router.get("/quran/api-status", async (_req, res) => {
  const status = await getQuranApiStatusInfo();
  res.json(status);
});

router.get("/quran/translations", (_req, res) => {
  res.json(TRANSLATION_OPTIONS);
});

router.get("/quran/chapters", async (req, res) => {
  try {
    const chapters = await getChapters();
    res.json(chapters);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch chapters from Quran Foundation API");
    res.status(502).json({ error: "Failed to load chapters from Quran Foundation API" });
  }
});

router.get("/quran/chapters/:chapterId/verses", async (req, res) => {
  const parsed = GetChapterVersesParams.safeParse({
    chapterId: Number(req.params.chapterId),
  });
  if (!parsed.success) {
    res.status(400).json({ error: "chapterId must be an integer between 1 and 114" });
    return;
  }

  try {
    const verses = await getChapterVerses(parsed.data.chapterId);
    res.json(verses);
  } catch (err) {
    req.log.error({ err, chapterId: parsed.data.chapterId }, "Failed to fetch chapter verses");
    res.status(502).json({ error: "Failed to load verses from Quran Foundation API" });
  }
});

router.get("/quran/chapters/:chapterId/translations/:translationId", async (req, res) => {
  const parsed = GetChapterVersesByTranslationParams.safeParse({
    chapterId: Number(req.params.chapterId),
    translationId: Number(req.params.translationId),
  });
  if (!parsed.success || parsed.data.translationId === TRANSLITERATION_ID) {
    res.status(400).json({ error: "Invalid chapterId or translationId" });
    return;
  }

  try {
    const verses = await getChapterVerses(parsed.data.chapterId, parsed.data.translationId);
    res.json(verses);
  } catch (err) {
    req.log.error(
      { err, chapterId: parsed.data.chapterId, translationId: parsed.data.translationId },
      "Failed to fetch translated chapter verses",
    );
    res.status(502).json({ error: "Failed to load translated verses from Quran Foundation API" });
  }
});

router.get("/quran/presets", (_req, res) => {
  res.json(DEMO_PRESETS);
});

router.post("/quran/match", async (req, res) => {
  const parsed = MatchRecitationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid recitation transcript input" });
    return;
  }

  try {
    const result = await matchArabicRecitation({
      transcript: parsed.data.transcript,
      currentChapterId: parsed.data.currentChapterId ?? null,
      currentVerseNumber: parsed.data.currentVerseNumber ?? null,
    });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error matching recitation transcript");
    res.status(500).json({ error: "Failed to match recitation" });
  }
});

export default router;
