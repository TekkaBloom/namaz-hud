import { logger } from "./logger";

export interface QuranChapterDto {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
  versesCount: number;
  revelationPlace: string;
}

export interface QuranVerseDto {
  id: number;
  verseKey: string;
  chapterId: number;
  chapterName: string;
  chapterNameArabic: string;
  verseNumber: number;
  juzNumber: number;
  textUthmani: string;
  textSimple: string;
  transliteration: string | null;
  translation: string;
  theme: string;
  audioUrl: string | null;
}

export interface DemoPresetDto {
  id: string;
  title: string;
  subtitle: string;
  chapterId: number;
  fromVerse: number;
  toVerse: number;
  recommendedRakat: number;
  themeSummary: string;
}

export interface TranslationOptionDto {
  code: string;
  label: string;
  nativeLabel: string;
  quranFoundationId: number;
  sourceName: string;
  rtl: boolean;
  isRegionalFallback: boolean;
  fallbackNote: string | null;
}

export const TRANSLATION_OPTIONS: TranslationOptionDto[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    quranFoundationId: 20,
    sourceName: "Saheeh International",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "ur",
    label: "Urdu",
    nativeLabel: "اردو",
    quranFoundationId: 234,
    sourceName: "Fatah Muhammad Jalandhari",
    rtl: true,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "ur-roman",
    label: "Urdu (Roman)",
    nativeLabel: "Roman Urdu",
    quranFoundationId: 831,
    sourceName: "Abul Ala Maududi (Roman Urdu)",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "phr",
    label: "Pahari / Pothohari",
    nativeLabel: "پہاڑی",
    quranFoundationId: 234,
    sourceName: "Fatah Muhammad Jalandhari (Urdu)",
    rtl: true,
    isRegionalFallback: true,
    fallbackNote: "Uses closest scholar-verified Quran Foundation edition (Urdu)",
  },
  {
    code: "bn",
    label: "Bangladeshi (Bengali)",
    nativeLabel: "বাংলা",
    quranFoundationId: 161,
    sourceName: "Taisirul Quran",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "syl",
    label: "Sylheti",
    nativeLabel: "সিলেটি",
    quranFoundationId: 161,
    sourceName: "Taisirul Quran (Bengali)",
    rtl: false,
    isRegionalFallback: true,
    fallbackNote: "Uses closest scholar-verified Quran Foundation edition (Bengali)",
  },
  {
    code: "gu",
    label: "Gujarati",
    nativeLabel: "ગુજરાતી",
    quranFoundationId: 225,
    sourceName: "Rabila Al-Umry",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "pa",
    label: "Punjabi",
    nativeLabel: "پنجابی",
    quranFoundationId: 234,
    sourceName: "Fatah Muhammad Jalandhari (Urdu/Shahmukhi)",
    rtl: true,
    isRegionalFallback: true,
    fallbackNote: "Uses closest scholar-verified Quran Foundation edition (Urdu)",
  },
  {
    code: "mr",
    label: "Marathi",
    nativeLabel: "मराठी",
    quranFoundationId: 226,
    sourceName: "Muhammad Shafi'i Ansari",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "kok",
    label: "Konkani",
    nativeLabel: "कोंकणी",
    quranFoundationId: 226,
    sourceName: "Muhammad Shafi'i Ansari (Marathi)",
    rtl: false,
    isRegionalFallback: true,
    fallbackNote: "Uses closest scholar-verified Quran Foundation edition (Marathi)",
  },
  {
    code: "tr",
    label: "Turkish",
    nativeLabel: "Türkçe",
    quranFoundationId: 77,
    sourceName: "Diyanet Isleri",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "fr",
    label: "French",
    nativeLabel: "Français",
    quranFoundationId: 31,
    sourceName: "Muhammad Hamidullah",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "ary",
    label: "Maghrebi",
    nativeLabel: "المغاربية",
    quranFoundationId: 31,
    sourceName: "Muhammad Hamidullah (French)",
    rtl: false,
    isRegionalFallback: true,
    fallbackNote: "Uses closest scholar-verified Quran Foundation edition (French) alongside Classical Arabic",
  },
  {
    code: "zgh",
    label: "Amazigh",
    nativeLabel: "Tamaziɣt",
    quranFoundationId: 236,
    sourceName: "Ramdane At Mansour",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "sq",
    label: "Albanian",
    nativeLabel: "Shqip",
    quranFoundationId: 88,
    sourceName: "Hasan Efendi Nahi",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "bs",
    label: "Bosnian",
    nativeLabel: "Bosanski",
    quranFoundationId: 126,
    sourceName: "Besim Korkut",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "ms",
    label: "Malay",
    nativeLabel: "Bahasa Melayu",
    quranFoundationId: 39,
    sourceName: "Abdullah Muhammad Basmeih",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "id",
    label: "Indonesian",
    nativeLabel: "Bahasa Indonesia",
    quranFoundationId: 33,
    sourceName: "Indonesian Islamic Affairs Ministry",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
  {
    code: "th",
    label: "Thai",
    nativeLabel: "ไทย",
    quranFoundationId: 51,
    sourceName: "King Fahad Quran Complex",
    rtl: false,
    isRegionalFallback: false,
    fallbackNote: null,
  },
];

const PUBLIC_API_BASE = "https://api.quran.com/api/v4";
const OAUTH_API_BASE = "https://apis.quran.foundation/content/api/v4";
const OAUTH_TOKEN_URL = "https://oauth2.quran.foundation/oauth2/token";
const AUDIO_CDN_BASE = "https://verses.quran.com/";
const TRANSLATION_ID = 20; // Saheeh International
const TRANSLITERATION_ID = 57; // Quran Foundation Official Phonetic Transliteration
const RECITATION_ID = 7; // Mishary Rashid Alafasy

let cachedOAuthToken: { token: string; expiresAt: number } | null = null;
let chaptersCache: { data: QuranChapterDto[]; fetchedAt: number } | null = null;
const versesCache = new Map<string, { data: QuranVerseDto[]; fetchedAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

const CHAPTER_THEMES: Record<number, string> = {
  1: "Praise, Mercy & Seeking the Straight Path",
  2: "Faith, Guidance & Accountability Before Allah",
  18: "Steadfastness in Faith & Divine Wisdom",
  36: "Signs of Creation, Resurrection & Mercy",
  55: "Countless Favors & Mercy of Ar-Rahman",
  56: "The Reality of the Hereafter",
  67: "Sovereignty of Allah & Purpose of Life",
  78: "The Great News of Resurrection",
  87: "Glorifying the Most High & Remembering the Hereafter",
  93: "Comfort in Hardship & Gratitude for Blessings",
  94: "With Hardship Comes Ease",
  97: "The Night of Decree (Laylatul Qadr)",
  103: "The Value of Time, Faith & Mutual Advice",
  108: "Abundance, Prayer & Gratitude",
  112: "Pure Monotheism & Oneness of Allah",
  113: "Seeking Refuge in the Lord of Daybreak",
  114: "Seeking Refuge in the Lord of Humanity",
};

export const DEMO_PRESETS: DemoPresetDto[] = [
  {
    id: "al-fatiha",
    title: "Surah Al-Fatiha",
    subtitle: "The Opening — recited in every rakat of Taraweeh",
    chapterId: 1,
    fromVerse: 1,
    toVerse: 7,
    recommendedRakat: 1,
    themeSummary: "Praise, divine mercy, and asking for steadfast guidance.",
  },
  {
    id: "al-mulk-opening",
    title: "Surah Al-Mulk (1–10)",
    subtitle: "Nightly protection & awe of creation",
    chapterId: 67,
    fromVerse: 1,
    toVerse: 10,
    recommendedRakat: 3,
    themeSummary: "Allah's sovereignty over life, death, and the seven heavens.",
  },
  {
    id: "al-qadr",
    title: "Surah Al-Qadr",
    subtitle: "The Night of Decree — heart of the last ten nights",
    chapterId: 97,
    fromVerse: 1,
    toVerse: 5,
    recommendedRakat: 7,
    themeSummary: "The revelation of the Quran and peace until the break of dawn.",
  },
  {
    id: "al-ikhlas",
    title: "Surah Al-Ikhlas",
    subtitle: "Pure Sincerity — frequently recited in final rakats & Witr",
    chapterId: 112,
    fromVerse: 1,
    toVerse: 4,
    recommendedRakat: 8,
    themeSummary: "The absolute Oneness and self-sufficiency of Allah.",
  },
  {
    id: "ar-rahman-opening",
    title: "Surah Ar-Rahman (1–13)",
    subtitle: "The Most Compassionate — rhythmic Taraweeh favorite",
    chapterId: 55,
    fromVerse: 1,
    toVerse: 13,
    recommendedRakat: 5,
    themeSummary: "Teaching the Quran, balance in creation, and gratitude.",
  },
];

function hasOAuthCredentials(): boolean {
  return Boolean(process.env["QURAN_CLIENT_ID"] && process.env["QURAN_CLIENT_SECRET"]);
}

async function getOAuthToken(): Promise<string | null> {
  const clientId = process.env["QURAN_CLIENT_ID"];
  const clientSecret = process.env["QURAN_CLIENT_SECRET"];
  if (!clientId || !clientSecret) return null;

  if (cachedOAuthToken && Date.now() < cachedOAuthToken.expiresAt) {
    return cachedOAuthToken.token;
  }

  try {
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const res = await fetch(OAUTH_TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials&scope=content",
    });

    if (!res.ok) {
      logger.warn({ status: res.status }, "Quran Foundation OAuth token request failed; falling back to public v4");
      return null;
    }

    const data = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) return null;

    const expiresInSec = data.expires_in ?? 3000;
    cachedOAuthToken = {
      token: data.access_token,
      expiresAt: Date.now() + Math.max(60, expiresInSec - 120) * 1000,
    };
    return cachedOAuthToken.token;
  } catch (err) {
    logger.warn({ err }, "Error fetching Quran Foundation OAuth token; falling back to public v4");
    return null;
  }
}

async function fetchQuranApi<T>(path: string): Promise<T> {
  const token = await getOAuthToken();
  if (token && process.env["QURAN_CLIENT_ID"]) {
    try {
      const oauthRes = await fetch(`${OAUTH_API_BASE}${path}`, {
        headers: {
          "x-auth-token": token,
          "x-client-id": process.env["QURAN_CLIENT_ID"],
          Accept: "application/json",
        },
      });
      if (oauthRes.ok) {
        return (await oauthRes.json()) as T;
      }
      logger.warn({ status: oauthRes.status, path }, "OAuth Quran API call returned non-OK; trying public v4");
    } catch (err) {
      logger.warn({ err, path }, "OAuth Quran API call threw; trying public v4");
    }
  }

  const res = await fetch(`${PUBLIC_API_BASE}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Quran Foundation API error ${res.status} for ${path}`);
  }
  return (await res.json()) as T;
}

function cleanTranslationHtml(raw: string): string {
  return raw
    .replace(/<sup[^>]*>.*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveAudioUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${AUDIO_CDN_BASE}${url.replace(/^\/+/, "")}`;
}

export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") // remove tashkeel & Quranic marks
    .replace(/\u0640/g, "") // tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\u0621-\u064A0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function getQuranApiStatusInfo() {
  let connected = true;
  try {
    await getChapters();
  } catch {
    connected = false;
  }
  return {
    connected,
    provider: "Quran Foundation Content API v4",
    authMode: (hasOAuthCredentials() ? "oauth2" : "public-v4") as "oauth2" | "public-v4",
    translationSource: "Saheeh International (Quran Foundation ID 20)",
    reciter: "Mishary Rashid Alafasy (Recitation 7)",
  };
}

export async function getChapters(): Promise<QuranChapterDto[]> {
  if (chaptersCache && Date.now() - chaptersCache.fetchedAt < CACHE_TTL_MS) {
    return chaptersCache.data;
  }

  interface RawChaptersResponse {
    chapters: Array<{
      id: number;
      name_simple: string;
      name_arabic: string;
      verses_count: number;
      revelation_place: string;
      translated_name?: { name?: string };
    }>;
  }

  const raw = await fetchQuranApi<RawChaptersResponse>("/chapters?language=en");
  const chapters: QuranChapterDto[] = raw.chapters.map((c) => ({
    id: c.id,
    nameSimple: c.name_simple,
    nameArabic: c.name_arabic,
    translatedName: c.translated_name?.name ?? c.name_simple,
    versesCount: c.verses_count,
    revelationPlace: c.revelation_place,
  }));

  chaptersCache = { data: chapters, fetchedAt: Date.now() };
  return chapters;
}

export async function getChapterVerses(
  chapterId: number,
  translationId: number = TRANSLATION_ID,
): Promise<QuranVerseDto[]> {
  const cacheKey = `${chapterId}:${translationId}`;
  const cached = versesCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const chapters = await getChapters();
  const chapter = chapters.find((c) => c.id === chapterId);
  const chapterName = chapter?.nameSimple ?? `Surah ${chapterId}`;
  const chapterNameArabic = chapter?.nameArabic ?? "";
  const chapterTheme =
    CHAPTER_THEMES[chapterId] ??
    `${chapter?.translatedName ?? chapterName} — Reflection & Guidance`;

  interface RawVersesResponse {
    verses: Array<{
      id: number;
      verse_number: number;
      verse_key: string;
      juz_number: number;
      text_uthmani?: string;
      text_imlaei_simple?: string;
      translations?: Array<{ resource_id: number; text: string }>;
      audio?: { url?: string };
    }>;
  }

  const translationIds =
    translationId === TRANSLITERATION_ID
      ? String(translationId)
      : `${translationId},${TRANSLITERATION_ID}`;

  // Fetch up to 50 verses per call (covers Al-Fatiha, Al-Mulk, Al-Qadr, Al-Ikhlas, and opening of longer surahs cleanly)
  const raw = await fetchQuranApi<RawVersesResponse>(
    `/verses/by_chapter/${chapterId}?language=en&words=false&translations=${translationIds}&audio=${RECITATION_ID}&fields=text_uthmani,text_imlaei_simple&per_page=50`,
  );

  const verses: QuranVerseDto[] = raw.verses.map((v) => {
    const trObj =
      v.translations?.find((t) => t.resource_id === translationId) ?? v.translations?.[0];
    const translitObj = v.translations?.find((t) => t.resource_id === TRANSLITERATION_ID);
    return {
      id: v.id,
      verseKey: v.verse_key,
      chapterId,
      chapterName,
      chapterNameArabic,
      verseNumber: v.verse_number,
      juzNumber: v.juz_number,
      textUthmani: v.text_uthmani ?? "",
      textSimple: v.text_imlaei_simple ?? normalizeArabic(v.text_uthmani ?? ""),
      transliteration: translitObj ? cleanTranslationHtml(translitObj.text) : null,
      translation: cleanTranslationHtml(trObj?.text ?? ""),
      theme: chapterTheme,
      audioUrl: resolveAudioUrl(v.audio?.url),
    };
  });

  versesCache.set(cacheKey, { data: verses, fetchedAt: Date.now() });
  return verses;
}

export async function getSingleVerse(chapterId: number, verseNumber: number): Promise<QuranVerseDto | null> {
  try {
    const verses = await getChapterVerses(chapterId);
    const found = verses.find((v) => v.verseNumber === verseNumber);
    if (found) return found;

    // For verses beyond 50 in long surahs (e.g. 2:285), fetch directly by verse key
    const chapters = await getChapters();
    const chapter = chapters.find((c) => c.id === chapterId);
    const verseKey = `${chapterId}:${verseNumber}`;

    interface RawSingleVerseResponse {
      verse: {
        id: number;
        verse_number: number;
        verse_key: string;
        juz_number: number;
        text_uthmani?: string;
        text_imlaei_simple?: string;
        translations?: Array<{ resource_id: number; text: string }>;
        audio?: { url?: string };
      };
    }

    const raw = await fetchQuranApi<RawSingleVerseResponse>(
      `/verses/by_key/${verseKey}?language=en&words=false&translations=${TRANSLATION_ID},${TRANSLITERATION_ID}&audio=${RECITATION_ID}&fields=text_uthmani,text_imlaei_simple`,
    );

    const v = raw.verse;
    const trObj =
      v.translations?.find((t) => t.resource_id === TRANSLATION_ID) ?? v.translations?.[0];
    const translitObj = v.translations?.find((t) => t.resource_id === TRANSLITERATION_ID);
    return {
      id: v.id,
      verseKey: v.verse_key,
      chapterId,
      chapterName: chapter?.nameSimple ?? `Surah ${chapterId}`,
      chapterNameArabic: chapter?.nameArabic ?? "",
      verseNumber: v.verse_number,
      juzNumber: v.juz_number,
      textUthmani: v.text_uthmani ?? "",
      textSimple: v.text_imlaei_simple ?? normalizeArabic(v.text_uthmani ?? ""),
      transliteration: translitObj ? cleanTranslationHtml(translitObj.text) : null,
      translation: cleanTranslationHtml(trObj?.text ?? ""),
      theme: CHAPTER_THEMES[chapterId] ?? `${chapter?.translatedName ?? `Surah ${chapterId}`} — Reflection`,
      audioUrl: resolveAudioUrl(v.audio?.url),
    };
  } catch (err) {
    logger.warn({ err, chapterId, verseNumber }, "Failed to fetch single verse");
    return null;
  }
}

function scoreVerseMatch(queryNorm: string, verseNorm: string): number {
  if (!queryNorm || !verseNorm) return 0;
  if (verseNorm.includes(queryNorm)) {
    return Math.min(1, 0.72 + (queryNorm.length / Math.max(verseNorm.length, 1)) * 0.28);
  }
  if (queryNorm.includes(verseNorm)) {
    return 0.88;
  }

  const qTokens = queryNorm.split(" ").filter((t) => t.length >= 2);
  const vTokens = verseNorm.split(" ").filter((t) => t.length >= 2);
  if (qTokens.length === 0 || vTokens.length === 0) return 0;

  let hits = 0;
  for (const qt of qTokens) {
    if (vTokens.some((vt) => vt === qt || (qt.length >= 3 && (vt.includes(qt) || qt.includes(vt))))) {
      hits += 1;
    }
  }
  const precision = hits / qTokens.length;
  const recall = hits / vTokens.length;
  return precision * 0.7 + recall * 0.3;
}

export async function matchArabicRecitation(params: {
  transcript: string;
  currentChapterId?: number | null;
  currentVerseNumber?: number | null;
}) {
  const normalizedQuery = normalizeArabic(params.transcript);
  const candidateChapterIds = new Set<number>([1, 67, 97, 112, 55, 113, 114, 108, 103]);
  if (params.currentChapterId && params.currentChapterId >= 1 && params.currentChapterId <= 114) {
    candidateChapterIds.add(params.currentChapterId);
  }

  // If transcript is Latin/English (e.g., manual judge search like "mercy" or "Al-Fatiha"), also support Quran Foundation search
  const isArabic = /[\u0600-\u06FF]/.test(params.transcript);

  let bestVerse: QuranVerseDto | null = null;
  let bestScore = 0;
  let bestChapterVerses: QuranVerseDto[] = [];

  if (isArabic && normalizedQuery.length >= 2) {
    // Load candidate chapters in parallel
    const chapterLists = await Promise.all(
      Array.from(candidateChapterIds).map(async (cid) => {
        try {
          return await getChapterVerses(cid);
        } catch {
          return [] as QuranVerseDto[];
        }
      }),
    );

    for (const verses of chapterLists) {
      for (const verse of verses) {
        const verseNorm = normalizeArabic(verse.textSimple || verse.textUthmani);
        let score = scoreVerseMatch(normalizedQuery, verseNorm);

        // Contextual continuity boost: if Imam is currently reciting this chapter, favor current/next few verses
        if (params.currentChapterId && verse.chapterId === params.currentChapterId) {
          score += 0.06;
          if (
            params.currentVerseNumber &&
            verse.verseNumber >= params.currentVerseNumber &&
            verse.verseNumber <= params.currentVerseNumber + 4
          ) {
            score += 0.08;
          }
        }

        if (score > bestScore) {
          bestScore = score;
          bestVerse = verse;
          bestChapterVerses = verses;
        }
      }
    }
  }

  // Fallback to Quran Foundation Search API if no strong local match (works for any of the 114 surahs or English queries!)
  if (!bestVerse || bestScore < 0.35) {
    try {
      interface RawSearchResponse {
        search?: {
          results?: Array<{
            verse_key: string;
          }>;
        };
      }
      const q = encodeURIComponent(isArabic ? normalizedQuery : params.transcript.trim());
      const searchRes = await fetchQuranApi<RawSearchResponse>(`/search?q=${q}&size=3&language=en`);
      const firstKey = searchRes.search?.results?.[0]?.verse_key;
      if (firstKey && firstKey.includes(":")) {
        const [cidStr, vNumStr] = firstKey.split(":");
        const cid = Number(cidStr);
        const vNum = Number(vNumStr);
        if (!Number.isNaN(cid) && !Number.isNaN(vNum)) {
          const verses = await getChapterVerses(cid);
          const found = verses.find((v) => v.verseNumber === vNum) ?? (await getSingleVerse(cid, vNum));
          if (found) {
            bestVerse = found;
            bestScore = 0.78;
            bestChapterVerses = verses;
          }
        }
      }
    } catch (err) {
      logger.warn({ err }, "Quran Foundation search fallback failed");
    }
  }

  if (!bestVerse || bestScore < 0.25) {
    return {
      matched: false,
      confidence: Number(Math.min(1, bestScore).toFixed(2)),
      normalizedQuery: normalizedQuery || params.transcript.trim(),
      verse: null,
      nextVerse: null,
    };
  }

  const nextVerse =
    bestChapterVerses.find((v) => v.verseNumber === bestVerse!.verseNumber + 1) ?? null;

  return {
    matched: true,
    confidence: Number(Math.min(0.99, bestScore).toFixed(2)),
    normalizedQuery: normalizedQuery || params.transcript.trim(),
    verse: bestVerse,
    nextVerse,
  };
}
