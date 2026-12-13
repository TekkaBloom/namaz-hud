import { useEffect, useState, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getGetChapterVersesByTranslationUrl,
  getChapterVersesByTranslation,
  getListChaptersUrl,
  getListTranslationOptionsUrl,
  listChapters,
  listTranslationOptions,
} from '@workspace/api-client-react';
import type { QuranChapter, QuranVerse, TranslationOption } from '@workspace/api-client-react';

const cacheName = `noor-quran-v1:${import.meta.env.BASE_URL}`;

type Result<T> = { value: T; source: 'saved' | 'network' | 'cache' };

async function loadWithTimeout<T>(
  signal: AbortSignal,
  load: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error('Quran data timed out')), 15000);
  const abort = () => controller.abort(signal.reason);
  try {
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
    return await load(controller.signal);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}

async function readThrough<T>(
  url: string,
  signal: AbortSignal,
  load: (signal: AbortSignal) => Promise<T>,
  valid: (data: T) => boolean,
): Promise<Result<T>> {
  let cache: Cache | undefined;
  try {
    cache = await window.caches.open(cacheName);
  } catch {
    // Private mode or unsupported storage.
  }

  try {
    signal.throwIfAborted();
    if (!navigator.onLine) throw new Error('Offline');
    const value = await loadWithTimeout(signal, load);
    signal.throwIfAborted();
    if (!valid(value)) throw new Error('Incomplete Quran data');
    if (cache) {
      try {
        await cache.put(url, Response.json(value));
        return { value, source: 'saved' };
      } catch {
        // Storage may be full; still show the network response.
      }
    }
    return { value, source: 'network' };
  } catch (error) {
    if (!signal.aborted && cache) {
      const hit = await cache.match(url);
      if (hit) {
        const value: T = await hit.json();
        if (valid(value)) return { value, source: 'cache' };
      }
    }
    throw error;
  }
}

function absoluteApiUrl(path: string) {
  return new URL(path, window.location.origin).href;
}

function validChapters(data: QuranChapter[]) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (chapter) =>
        Number.isInteger(chapter.id) &&
        chapter.id >= 1 &&
        chapter.id <= 114 &&
        Number.isInteger(chapter.versesCount) &&
        chapter.versesCount > 0,
    )
  );
}

function validTranslations(data: TranslationOption[]) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (translation) =>
        typeof translation.code === 'string' &&
        translation.code.length > 0 &&
        Number.isInteger(translation.quranFoundationId) &&
        translation.quranFoundationId > 0 &&
        translation.quranFoundationId !== 57,
    )
  );
}

function subscribeOnlineStatus(onStoreChange: () => void) {
  window.addEventListener('online', onStoreChange);
  window.addEventListener('offline', onStoreChange);
  return () => {
    window.removeEventListener('online', onStoreChange);
    window.removeEventListener('offline', onStoreChange);
  };
}

function getOnlineSnapshot() {
  return !navigator.onLine;
}

function getServerSnapshot() {
  return false;
}

const queryOptions = {
  networkMode: 'always',
  retry: false,
  refetchOnReconnect: true,
} as const;

export function useOfflineQuran(chapterId: number, langCode: string) {
  const chaptersUrl = absoluteApiUrl(getListChaptersUrl());
  const translationsUrl = absoluteApiUrl(getListTranslationOptionsUrl());

  const chaptersQuery = useQuery({
    queryKey: ['offline-quran', chaptersUrl],
    queryFn: ({ signal }) =>
      readThrough<QuranChapter[]>(
        chaptersUrl,
        signal,
        (requestSignal) => listChapters({ signal: requestSignal }),
        validChapters,
      ),
    ...queryOptions,
  });

  const translationsQuery = useQuery({
    queryKey: ['offline-quran', translationsUrl],
    queryFn: ({ signal }) =>
      readThrough<TranslationOption[]>(
        translationsUrl,
        signal,
        (requestSignal) => listTranslationOptions({ signal: requestSignal }),
        validTranslations,
      ),
    ...queryOptions,
  });

  const chapters = chaptersQuery.data?.value;
  const translations = translationsQuery.data?.value;
  const selectedTranslation = translations?.find((translation) => translation.code === langCode) ?? null;
  const translationId = selectedTranslation?.quranFoundationId;
  const chapterMetadata = chapters?.find((chapter) => chapter.id === chapterId);
  const versesPath = translationId
    ? getGetChapterVersesByTranslationUrl(chapterId, translationId)
    : null;
  const versesUrl = versesPath ? absoluteApiUrl(versesPath) : 'offline-quran:no-translation';

  const versesQuery = useQuery({
    queryKey: ['offline-quran', versesUrl],
    enabled: !!chapterMetadata && !!translationId,
    queryFn: ({ signal }) =>
      readThrough<QuranVerse[]>(
        versesUrl,
        signal,
        (requestSignal) => getChapterVersesByTranslation(chapterId, translationId!, { signal: requestSignal }),
        (data) =>
          !!chapterMetadata &&
          Array.isArray(data) &&
          data.length === chapterMetadata.versesCount &&
          data.every(
            (verse, index) =>
              verse.chapterId === chapterId &&
              verse.verseNumber === index + 1 &&
              verse.verseKey === `${chapterId}:${index + 1}` &&
              typeof verse.textUthmani === 'string' &&
              verse.textUthmani.length > 0 &&
              typeof verse.translation === 'string',
          ),
      ),
    ...queryOptions,
  });

  const versesResult = chapterMetadata && translationId ? versesQuery.data : undefined;
  const verses = versesResult?.value;
  const missingChapterMetadata = !!chapters && !chapterMetadata;
  const missingTranslationMetadata = !!translations && !selectedTranslation;
  const failed =
    chaptersQuery.isError ||
    translationsQuery.isError ||
    versesQuery.isError ||
    missingChapterMetadata ||
    missingTranslationMetadata;

  const retry = () => {
    if (chaptersQuery.isError || missingChapterMetadata) void chaptersQuery.refetch();
    if (translationsQuery.isError || missingTranslationMetadata) void translationsQuery.refetch();
    if (versesQuery.isError) void versesQuery.refetch();
  };

  const results = [chaptersQuery.data, translationsQuery.data, versesResult];
  const fromCache = results.some((result) => result?.source === 'cache');
  const saved =
    !!chapters &&
    !!translations &&
    !!verses &&
    results.every((result) => result && result.source !== 'network');
  const offline = useSyncExternalStore(subscribeOnlineStatus, getOnlineSnapshot, getServerSnapshot);

  const [savedChapters, setSavedChapters] = useState<number[]>([]);
  useEffect(() => {
    let current = true;
    setSavedChapters([]);
    if (!translationId || !chapters) return;

    async function listSaved(catalog: QuranChapter[], id: number) {
      try {
        const cache = await window.caches.open(cacheName);
        const urls = new Set((await cache.keys()).map((request) => request.url));
        if (current) {
          setSavedChapters(
            catalog
              .filter((chapter) =>
                urls.has(absoluteApiUrl(getGetChapterVersesByTranslationUrl(chapter.id, id))),
              )
              .map((chapter) => chapter.id),
          );
        }
      } catch {
        // Storage unavailable.
      }
    }

    void listSaved(chapters, translationId);
    return () => {
      current = false;
    };
  }, [chapters, translationId, versesQuery.dataUpdatedAt]);

  return {
    chapters,
    translations,
    selectedTranslation,
    verses,
    failed,
    retry,
    offline,
    fromCache,
    saved,
    savedChapters,
  };
}
