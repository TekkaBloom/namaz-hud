import assert from "node:assert/strict";
import test from "node:test";
import {
  TRANSLITERATION_ID,
  getChapterVerses,
  getSingleVerse,
} from "./quran-api";

type StubMode = "requested" | "transliteration-only" | "empty-second-page";

const requestedUrls: string[] = [];
let stubMode: StubMode = "requested";

function jsonResponse(payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function makeVerse(verseNumber: number, translationId: number) {
  const translations = [
    {
      resource_id: TRANSLITERATION_ID,
      text: `transliteration ${verseNumber}`,
    },
  ];
  if (stubMode === "requested") {
    translations.unshift({
      resource_id: translationId,
      text: `translation ${translationId} verse ${verseNumber}`,
    });
  }

  return {
    id: 2000 + verseNumber,
    verse_number: verseNumber,
    verse_key: `2:${verseNumber}`,
    juz_number: Math.ceil(verseNumber / 100),
    text_uthmani: `uthmani ${verseNumber}`,
    text_imlaei_simple: `simple ${verseNumber}`,
    translations,
    audio: { url: `audio/${verseNumber}.mp3` },
  };
}

function versePagesForTranslation(translationId: number): number[] {
  return requestedUrls.flatMap((rawUrl) => {
    const url = new URL(rawUrl);
    if (url.pathname !== "/api/v4/verses/by_chapter/2") return [];
    const requestedTranslation = url.searchParams.get("translations")?.split(",")[0];
    if (requestedTranslation !== String(translationId)) return [];
    return [Number(url.searchParams.get("page") ?? "1")];
  });
}

async function stubFetch(input: unknown) {
  const rawUrl = String(input);
  requestedUrls.push(rawUrl);
  const url = new URL(rawUrl);

  if (url.pathname === "/api/v4/chapters") {
    return jsonResponse({
      chapters: [
        {
          id: 2,
          name_simple: "Al-Baqarah",
          name_arabic: "البقرة",
          verses_count: 286,
          revelation_place: "madinah",
          translated_name: { name: "The Cow" },
        },
      ],
    });
  }

  if (url.pathname === "/api/v4/verses/by_chapter/2") {
    const page = Number(url.searchParams.get("page") ?? "1");
    if (stubMode === "empty-second-page" && page === 2) {
      return jsonResponse({ verses: [] });
    }

    const translationId = Number(url.searchParams.get("translations")?.split(",")[0]);
    const start = (page - 1) * 50 + 1;
    const end = Math.min(page * 50, 286);
    const verses = Array.from({ length: Math.max(0, end - start + 1) }, (_, index) =>
      makeVerse(start + index, translationId),
    );
    return jsonResponse({ verses });
  }

  throw new Error(`Unexpected fetch URL: ${rawUrl}`);
}

test("chapter verses paginate completely, cache safely, and keep transliteration separate", async (t) => {
  t.mock.method(globalThis, "fetch", stubFetch);

  const verses = await getChapterVerses(2);

  assert.equal(verses.length, 286);
  assert.deepEqual(
    verses.map((verse) => verse.verseNumber),
    Array.from({ length: 286 }, (_, index) => index + 1),
  );
  assert.equal(verses[0].verseKey, "2:1");
  assert.equal(verses[285].verseKey, "2:286");
  assert.equal(verses[285].translation, "translation 20 verse 286");
  assert.deepEqual(versePagesForTranslation(20), [1, 2, 3, 4, 5, 6]);

  const requestCountBeforeSingleVerse = requestedUrls.length;
  const singleVerse = await getSingleVerse(2, 255);
  assert.equal(singleVerse?.verseKey, "2:255");
  assert.equal(singleVerse?.translation, "translation 20 verse 255");
  assert.equal(requestedUrls.length, requestCountBeforeSingleVerse);

  const urduVerses = await getChapterVerses(2, 234);
  assert.equal(urduVerses.length, 286);
  assert.equal(urduVerses[0].translation, "translation 234 verse 1");
  assert.deepEqual(versePagesForTranslation(234), [1, 2, 3, 4, 5, 6]);

  stubMode = "transliteration-only";
  const transliterationOnly = await getChapterVerses(2, 99);
  assert.equal(transliterationOnly[0].translation, "");
  assert.equal(transliterationOnly[0].transliteration, "transliteration 1");
  assert.deepEqual(versePagesForTranslation(99), [1, 2, 3, 4, 5, 6]);

  stubMode = "empty-second-page";
  await assert.rejects(
    () => getChapterVerses(2, 555),
    /Unexpected verses for chapter 2 page 2/,
  );
  assert.deepEqual(versePagesForTranslation(555), [1, 2]);

  stubMode = "requested";
  const retried = await getChapterVerses(2, 555);
  assert.equal(retried.length, 286);
  assert.equal(retried[285].translation, "translation 555 verse 286");
  assert.deepEqual(versePagesForTranslation(555), [1, 2, 1, 2, 3, 4, 5, 6]);
});
