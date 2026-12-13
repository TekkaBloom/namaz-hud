import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearch } from "wouter";
import {
  useListDemoPresets,
  useMatchRecitation,
  useCreateBookmark,
  getListBookmarksQueryKey,
} from "@workspace/api-client-react";
import type { DemoPreset } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Languages,
  ListMusic,
  Mic,
  MicOff,
  Play,
  Plus,
  RotateCcw,
  Settings2,
  Square,
  StepForward,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { Shell, ApiAttribution } from "@/components/shell";
import { VerseDisplay, type HudTextScale } from "@/components/verse-display";
import { PostureCornerAvatar, type HudSurface } from "@/components/posture-avatar";
import {
  buildPrayerSteps,
  getSilentCongregationGuidance,
  MADHHABS,
  PRAYER_TYPES,
  SOLO_PLAYLIST_PRESETS,
  type Madhhab,
  type PrayerContext,
  type PrayerType,
} from "@/lib/prayer";
import { useToast } from "@/hooks/use-toast";
import { useOfflineQuran } from "@/hooks/use-offline-quran";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useScreenAwake } from "@/hooks/use-screen-awake";

type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((e: {
        resultIndex: number;
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function releaseRecognition(rec: SR | null) {
  if (!rec) return;
  rec.onend = null;
  rec.onresult = null;
  rec.onerror = null;
  try {
    rec.stop();
  } catch {
    /* Already stopped. */
  }
}

const TEXT_SCALES: { value: HudTextScale; label: string }[] = [
  { value: "sm", label: "S" },
  { value: "md", label: "M" },
  { value: "lg", label: "L" },
  { value: "xl", label: "XL" },
];

const HUD_SURFACES: { value: HudSurface; label: string; archClass: string; bannerClass: string }[] = [
  {
    value: "clear",
    label: "Clear",
    archClass: "bg-transparent border-foreground/15 backdrop-blur-[2px]",
    bannerClass: "bg-transparent border-foreground/15 backdrop-blur-[2px]",
  },
  {
    value: "ink",
    label: "Night Ink",
    archClass: "bg-card/55 border-border/65 backdrop-blur-md",
    bannerClass: "bg-card/45 border-border/60 backdrop-blur-md",
  },
  {
    value: "emerald",
    label: "Emerald",
    archClass: "bg-[hsl(168_32%_8%/0.68)] border-[hsl(168_40%_28%/0.55)] backdrop-blur-md",
    bannerClass: "bg-[hsl(168_32%_8%/0.58)] border-[hsl(168_40%_28%/0.5)] backdrop-blur-md",
  },
  {
    value: "obsidian",
    label: "Obsidian",
    archClass: "bg-[hsl(220_18%_6%/0.78)] border-white/15 backdrop-blur-md",
    bannerClass: "bg-[hsl(220_18%_6%/0.68)] border-white/15 backdrop-blur-md",
  },
];

export default function Hud() {
  const search = useSearch();
  const qc = useQueryClient();
  const { toast } = useToast();
  const initial = useMemo(() => {
    const v = new URLSearchParams(search).get("verse");
    if (v && /^\d+:\d+$/.test(v)) {
      const [c, n] = v.split(":").map(Number);
      if (Number.isInteger(c) && c >= 1 && c <= 114 && Number.isSafeInteger(n) && n > 0) {
        return { c, n };
      }
    }
    return { c: 1, n: 1 };
  }, [search]);

  const [chapterId, setChapterId] = useState(initial.c);
  const [requestedIndex, setIndex] = useState(initial.n - 1);

  const [langCode, setLangCode] = useState(() => localStorage.getItem("noor-lang") ?? "en");
  const [prayerType, setPrayerType] = useState<PrayerType>(
    () => (localStorage.getItem("noor-prayer-type") as PrayerType) || "taraweeh",
  );
  const [madhhab, setMadhhab] = useState<Madhhab>(
    () => (localStorage.getItem("noor-madhhab") as Madhhab) || "hanafi",
  );
  const [textScale, setTextScale] = useState<HudTextScale>(
    () => (localStorage.getItem("noor-text-scale") as HudTextScale) || "md",
  );
  const [hudSurface, setHudSurface] = useState<HudSurface>(
    () => (localStorage.getItem("noor-hud-surface") as HudSurface) || "clear",
  );
  const [showTransliteration, setShowTransliteration] = useState<boolean>(
    () => localStorage.getItem("noor-translit") !== "0",
  );
  const [prayerContext, setPrayerContext] = useState<PrayerContext>(
    () => (localStorage.getItem("noor-prayer-ctx") as PrayerContext) || "congregation-loud",
  );
  const [playlistIds, setPlaylistIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("noor-solo-playlist");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.every((id) => Number.isInteger(id) && id >= 1 && id <= 114)
        ) {
          return parsed;
        }
      }
    } catch {
      // ignore invalid storage
    }
    return [112, 113, 114];
  });
  const [lastSpokenCue, setLastSpokenCue] = useState<string | null>(null);

  const screenAwake = useScreenAwake();
  const [mosque, setMosque] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const immersiveFullscreen = useRef(false);
  const wantsFullscreen = useRef(false);
  const [total, setTotal] = useState(() => PRAYER_TYPES[prayerType]?.defaultRakats ?? 8);
  const [rakat, setRakat] = useState(1);
  const [stepIndex, setStepIndex] = useState(0);
  const [demo, setDemo] = useState<DemoPreset | null>(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [confidence, setConfidence] = useState<number | null>(null);

  const quran = useOfflineQuran(chapterId, langCode);
  const { chapters, translations, verses, selectedTranslation } = quran;
  const presets = useListDemoPresets();

  useEffect(() => {
    localStorage.setItem("noor-lang", langCode);
  }, [langCode]);
  useEffect(() => {
    localStorage.setItem("noor-prayer-type", prayerType);
  }, [prayerType]);
  useEffect(() => {
    localStorage.setItem("noor-madhhab", madhhab);
  }, [madhhab]);
  useEffect(() => {
    localStorage.setItem("noor-text-scale", textScale);
  }, [textScale]);
  useEffect(() => {
    localStorage.setItem("noor-hud-surface", hudSurface);
  }, [hudSurface]);
  useEffect(() => {
    localStorage.setItem("noor-translit", showTransliteration ? "1" : "0");
  }, [showTransliteration]);
  useEffect(() => {
    localStorage.setItem("noor-prayer-ctx", prayerContext);
  }, [prayerContext]);
  useEffect(() => {
    localStorage.setItem("noor-solo-playlist", JSON.stringify(playlistIds));
  }, [playlistIds]);

  const activeSurface = HUD_SURFACES.find((s) => s.value === hudSurface) ?? HUD_SURFACES[0];

  const match = useMatchRecitation();
  const createBookmark = useCreateBookmark();

  const index = verses?.length ? Math.min(requestedIndex, verses.length - 1) : requestedIndex;
  const verse = verses?.[index];
  const next = verses?.[index + 1];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recRef = useRef<SR | null>(null);
  const matchVersion = useRef(0);
  const goTo = useCallback((c: number, n: number) => {
    setChapterId(c);
    setIndex(Math.max(0, n - 1));
  }, []);

  function stopDemo() {
    setDemo(null);
    audioRef.current?.pause();
  }

  const navigateVerse = (c: number, n: number) => {
    matchVersion.current++;
    stopDemo();
    goTo(c, n);
  };
  const queueSolo = (number: number) => {
    if (playlistIds.length) navigateVerse(playlistIds[(number - 1) % playlistIds.length], 1);
  };

  // Prayer steps driven by PrayerType + Madhhab + Rakat
  const steps = useMemo(
    () => buildPrayerSteps(prayerType, madhhab, rakat, total),
    [prayerType, madhhab, rakat, total],
  );
  const activeStep = steps[Math.min(stepIndex, steps.length - 1)];
  const madhhabInfo = MADHHABS[madhhab];
  const prayerInfo = PRAYER_TYPES[prayerType];

  const exitImmersive = useCallback(() => {
    wantsFullscreen.current = false;
    setMosque(false);
    if (immersiveFullscreen.current) {
      immersiveFullscreen.current = false;
      if (document.fullscreenElement === document.documentElement) {
        void document.exitFullscreen?.().catch(() => {
          // Browser fullscreen exit is only a progressive enhancement.
        });
      }
    }
  }, []);

  const enterImmersive = () => {
    setSettingsOpen(false);
    setMosque(true);
    wantsFullscreen.current = true;
    if (document.fullscreenElement) return;
    try {
      const request = document.documentElement.requestFullscreen?.();
      if (request) {
        void request
          .then(() => {
            if (document.fullscreenElement !== document.documentElement) return;
            if (!wantsFullscreen.current) {
              void document.exitFullscreen?.().catch(() => {
                // Ignore stale fullscreen cleanup failure.
              });
              return;
            }
            immersiveFullscreen.current = true;
          })
          .catch(() => {
            // Immersive CSS mode still works when browser fullscreen is unavailable.
          });
      }
    } catch {
      // Immersive CSS mode still works when browser fullscreen is unavailable.
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      const element = document.fullscreenElement;
      if (!element) {
        wantsFullscreen.current = false;
        if (immersiveFullscreen.current) {
          immersiveFullscreen.current = false;
          setMosque(false);
        }
        return;
      }
      if (immersiveFullscreen.current && element !== document.documentElement) {
        wantsFullscreen.current = false;
        immersiveFullscreen.current = false;
        setMosque(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      wantsFullscreen.current = false;
      if (immersiveFullscreen.current) {
        immersiveFullscreen.current = false;
        if (document.fullscreenElement === document.documentElement) {
          void document.exitFullscreen?.().catch(() => {
            // Browser fullscreen exit is only a progressive enhancement.
          });
        }
      }
    };
  }, []);

  const handlePrayerTypeChange = (nextType: PrayerType) => {
    setPrayerType(nextType);
    setTotal(PRAYER_TYPES[nextType].defaultRakats);
    setRakat(1);
    setStepIndex(0);
    if (prayerContext === "solo") queueSolo(1);
  };

  const handleMadhhabChange = (nextMadhhab: Madhhab) => {
    setMadhhab(nextMadhhab);
    setStepIndex(0);
  };

  const advancePosture = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else if (rakat < total) {
      const nextRakat = rakat + 1;
      setRakat(nextRakat);
      setStepIndex(0);
      if (prayerContext === "solo") queueSolo(nextRakat);
    } else {
      setRakat(1);
      setStepIndex(0);
      if (prayerContext === "solo") queueSolo(1);
    }
  };
  const advancePostureRef = useRef(advancePosture);
  advancePostureRef.current = advancePosture;
  const stepsRef = useRef(steps);
  stepsRef.current = steps;

  const resetPrayer = () => {
    setRakat(1);
    setStepIndex(0);
    if (prayerContext === "solo") queueSolo(1);
  };

  // Demo audio
  useEffect(() => {
    if (!demo || !verse || verse.chapterId !== demo.chapterId || !verses) return;
    const a = audioRef.current;
    let cancelled = false;
    let timer: number | undefined;
    const advance = () => {
      if (cancelled) return;
      cancelled = true;
      if (verse.verseNumber >= demo.toVerse || index >= verses.length - 1) setDemo(null);
      else setIndex(index + 1);
    };
    const fallback = () => {
      if (!cancelled && timer === undefined) timer = window.setTimeout(advance, 7000);
    };
    if (a && verse.audioUrl) {
      a.onended = advance;
      a.onerror = fallback;
      a.src = verse.audioUrl;
      a.play().catch(fallback);
    } else fallback();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (a) {
        a.onended = null;
        a.onerror = null;
        a.pause();
      }
    };
  }, [demo, verse, verses, index]);

  const startDemo = (p: DemoPreset) => {
    stopListening();
    setDemo(p);
    setPrayerType("taraweeh");
    setTotal(p.recommendedRakat === 20 ? 20 : 8);
    setRakat(1);
    setStepIndex(0);
    goTo(p.chapterId, p.fromVerse);
    setSettingsOpen(false);
  };

  // Microphone
  const lastMatchAt = useRef(0);
  const ctxRef = useRef({ chapterId, verseNumber: verse?.verseNumber });
  ctxRef.current = { chapterId, verseNumber: verse?.verseNumber };
  const matchRef = useRef(match.mutate);
  matchRef.current = match.mutate;
  const detachRecognition = useCallback(() => {
    const rec = recRef.current;
    recRef.current = null;
    matchVersion.current++;
    releaseRecognition(rec);
  }, []);
  useEffect(() => detachRecognition, [detachRecognition]);

  function stopListening() {
    detachRecognition();
    setListening(false);
    setTranscript("");
    setConfidence(null);
    setLastSpokenCue(null);
  }

  const startListening = () => {
    const W = window as unknown as {
      SpeechRecognition?: new () => SR;
      webkitSpeechRecognition?: new () => SR;
    };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) {
      toast({
        title: "Listening unavailable",
        description: "This browser has no speech recognition. Try Chrome, or use Demo Mode in Settings.",
      });
      return;
    }
    stopDemo();
    lastMatchAt.current = 0;
    const rec = new Ctor();
    let lastCueIndex = -1;
    rec.lang = "ar-SA";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      if (recRef.current !== rec) return;
      const chunks: string[] = [];
      for (let i = e.resultIndex; i < e.results.length; i++) chunks.push(e.results[i][0].transcript);
      const text = chunks.join(" ").trim();
      setTranscript(text);

      const norm = text
        .replace(/[\u064B-\u065F\u0670]/g, "")
        .replace(/[أإآٱ]/g, "ا");
      const now = Date.now();
      const itidal = norm.includes("سمع الله لمن حمده");
      const taslim = norm.includes("السلام عليكم");
      const takbeer = norm.includes("الله اكبر");
      if (itidal || taslim || takbeer) {
        if (lastCueIndex === e.resultIndex) return;
        lastCueIndex = e.resultIndex;
        matchVersion.current++;
        if (itidal) {
          const idx = stepsRef.current.findIndex((s) => s.posture === "itidal");
          if (idx >= 0) {
            setStepIndex(idx);
            setLastSpokenCue("Heard: Sami'Allahu liman hamidah → I'tidal");
          }
        } else if (taslim) {
          const idx = stepsRef.current.findIndex((s) => s.posture === "taslim");
          if (idx >= 0) {
            setStepIndex(idx);
            setLastSpokenCue("Heard: As-salamu alaykum → Taslim");
          }
        } else {
          advancePostureRef.current();
          setLastSpokenCue("Heard: Allahu Akbar → Next movement");
        }
        return;
      }

      if (text.split(/\s+/).length >= 3 && now - lastMatchAt.current > 1800) {
        lastMatchAt.current = now;
        setLastSpokenCue(null);
        const version = ++matchVersion.current;
        matchRef.current(
          {
            data: {
              transcript: text,
              currentChapterId: ctxRef.current.chapterId,
              currentVerseNumber: ctxRef.current.verseNumber ?? null,
            },
          },
          {
            onSuccess: (r) => {
              if (recRef.current !== rec || version !== matchVersion.current) return;
              setConfidence(r.confidence);
              if (r.matched && r.verse) goTo(r.verse.chapterId, r.verse.verseNumber);
            },
          },
        );
      }
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech") return;
      if (e.error === "not-allowed") {
        toast({ title: "Microphone blocked", description: "Allow mic access to follow the imam." });
      } else {
        toast({
          title: "Listening interrupted",
          description: "Speech recognition hit a problem. Check the microphone, then tap Listen again.",
        });
      }
      stopListening();
    };
    rec.onend = () => {
      if (recRef.current !== rec) return;
      try {
        lastCueIndex = -1;
        rec.start();
      } catch {
        stopListening();
      }
    };
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      stopListening();
    }
  };

  const bookmark = () => {
    if (!verse) return;
    createBookmark.mutate(
      {
        data: {
          verseKey: verse.verseKey,
          chapterName: verse.chapterName,
          textUthmani: verse.textUthmani,
          translation: verse.translation,
          note: null,
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
          toast({ title: "Saved for later", description: `${verse.chapterName} ${verse.verseKey}` });
        },
        onError: () => toast({ title: "Could not save", description: "Try again in a moment." }),
      },
    );
  };

  const pillBtn =
    "inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/85 backdrop-blur-md px-2.5 sm:px-3.5 py-2 text-xs font-medium transition-all duration-300 hover:border-primary/60 hover:text-primary disabled:opacity-40 shadow-lg";
  const missingOfflineText = quran.failed && quran.offline && !verses;
  const quranBusy = !quran.failed && (!chapters || !translations || !verses);
  const screenAwakeStatus = !screenAwake.supported
    ? "Unsupported"
    : !screenAwake.enabled
      ? "Off"
      : screenAwake.active
        ? "On"
        : "Paused";

  const showDuaSpotlight =
    prayerType === "janazah" ||
    activeStep.posture === "qunoot" ||
    activeStep.posture === "takbeer" ||
    activeStep.posture === "istiraha" ||
    activeStep.posture === "tashahhud" ||
    activeStep.posture === "taslim";

  const renderAvatar = (ar = false) => (
    <PostureCornerAvatar
      ar={ar}
      posture={activeStep.posture}
      rakat={rakat}
      total={total}
      labelOverride={activeStep.label}
      cueOverride={activeStep.cue}
      rakatLabelOverride={prayerType === "janazah" ? `Step ${stepIndex + 1}/${steps.length}` : undefined}
      handStyle={madhhabInfo.handStyle}
      surface={hudSurface}
      onAdvance={advancePosture}
      compact={mosque}
    />
  );

  const arActions = (
    <>
      <button
        type="button"
        data-testid="button-prev-verse"
        disabled={!verse || index <= 0}
        onClick={() => navigateVerse(chapterId, index)}
        className="ar-action"
        aria-label="Previous ayah"
      >
        <ChevronLeft /> Previous
      </button>
      <button
        type="button"
        data-testid="button-next-verse"
        disabled={!verses || index >= verses.length - 1}
        onClick={() => navigateVerse(chapterId, index + 2)}
        className="ar-action"
        aria-label="Next ayah"
      >
        <ChevronRight /> Next
      </button>
      <button
        type="button"
        data-testid="button-bookmark"
        disabled={!verse || createBookmark.isPending}
        onClick={bookmark}
        className="ar-action"
      >
        <Bookmark /> Save
      </button>
      <button
        type="button"
        data-testid="button-mic"
        onClick={listening ? stopListening : startListening}
        className="ar-action"
        aria-label={listening ? "Stop listening" : "Listen"}
      >
        {listening ? <MicOff /> : <Mic />} {listening ? "Stop mic" : "Listen"}
      </button>
      <button
        type="button"
        data-testid="button-quick-demo"
        onClick={() => {
          if (demo) stopDemo();
          else if (presets.data?.length) startDemo(presets.data[0]);
        }}
        disabled={!demo && !presets.data?.length}
        className="ar-action"
      >
        {demo ? <Square /> : <Play />} {demo ? "Stop demo" : "Demo"}
      </button>
      <button
        type="button"
        data-testid="button-mosque-mode"
        onClick={mosque ? exitImmersive : enterImmersive}
        className="ar-action"
        aria-pressed={mosque}
      >
        {mosque ? <Minimize /> : <Maximize />} {mosque ? "Exit immersive" : "Immersive"}
      </button>
    </>
  );

  return (
    <Shell
      hideChrome={mosque}
      media={<audio ref={audioRef} data-testid="audio-demo" />}
      ar={{
        verse,
        avatar: renderAvatar(true),
        textScale,
        rtl: selectedTranslation?.rtl,
        activeLabel: listening ? "Microphone listening" : demo ? "Recitation demo playing" : undefined,
        status: !verse
          ? quran.failed
            ? "Verse unavailable"
            : "Loading verse…"
          : quran.offline
            ? "Offline"
            : undefined,
        actions: arActions,
      }}
    >

      {/* Main spatial HUD canvas: open upper view, simplified HUD writing anchored centre-bottom */}
      <div
        className={`hud-canvas relative transition-colors duration-1000 flex flex-col justify-end ${
          mosque ? "bg-[hsl(282_30%_3%/0.94)] min-h-[calc(100dvh-3.5rem)]" : "min-h-[calc(100dvh-64px)]"
        }`}
      >
        {/* Subtle top context strip (prayer type, school, active demo/mic status) */}
        {!mosque && (
          <div className="hud-context mx-auto w-full max-w-4xl px-4 pt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <span className="rounded-full border border-border/60 bg-card/50 px-3 py-1 text-primary" data-testid="badge-prayer-type">
              {prayerInfo.shortLabel}
            </span>
            <span className="rounded-full border border-border/60 bg-card/50 px-3 py-1" data-testid="badge-madhhab">
              {madhhabInfo.label}
            </span>
            {selectedTranslation && (
              <span className="rounded-full border border-border/60 bg-card/50 px-3 py-1">
                {selectedTranslation.label}
              </span>
            )}
            <span className="rounded-full border border-border/60 bg-card/50 px-3 py-1 text-accent" data-testid="badge-prayer-context">
              {prayerContext === "congregation-loud"
                ? "Congregation · Loud"
                : prayerContext === "congregation-silent"
                  ? "Congregation · Silent"
                  : "Solo · Playlist"}
            </span>
            {demo && (
              <button
                onClick={stopDemo}
                data-testid="button-stop-demo-pill"
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-accent"
              >
                <Square className="h-3 w-3" /> Demo: {demo.title}
              </button>
            )}
          </div>
        )}

        {/* Flexible open upper space for uncluttered AR / Mosque HUD feel */}
        <div className="hud-open-space flex-1" />

        {/* CENTRE-BOTTOM HUD WRITING — rests lower, rises smoothly on hover */}
        <main className="hud-writing mx-auto w-full max-w-3xl px-4 pb-8 lg:pb-2 lg:px-10">
          {/* Active posture / dua / hand-gesture cue banner */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${prayerType}-${madhhab}-${rakat}-${stepIndex}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35 }}
              data-testid="banner-posture-cue"
              className={`hud-cue mb-2.5 rounded-2xl border px-4 py-2 text-center transition-colors duration-500 ${
                showDuaSpotlight
                  ? hudSurface === "clear"
                    ? "border-primary/45 bg-primary/5 backdrop-blur-[2px]"
                    : "border-primary/45 bg-primary/10 backdrop-blur-md"
                  : activeSurface.bannerClass
              }`}
            >
              <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em]">
                <span className="text-accent font-semibold">{activeStep.label}</span>
                {activeStep.badge && (
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-primary">
                    {activeStep.badge}
                  </span>
                )}
                <span className="text-muted-foreground">· {activeStep.cue}</span>
              </div>
              <p dir="rtl" lang="ar" className="font-arabic text-lg text-foreground/95 mt-0.5">
                {activeStep.arabic}
              </p>
              <p className="text-xs text-foreground/80 mt-0.5">{activeStep.meaning}</p>
              {activeStep.gestureNote && (
                <p className="text-[11px] text-muted-foreground mt-0.5">{activeStep.gestureNote}</p>
              )}
              {prayerContext === "congregation-silent" && activeStep.posture === "qiyam" && (
                <p className="text-[11px] text-primary/90 mt-1" data-testid="text-silent-guidance">
                  {getSilentCongregationGuidance(madhhab, rakat)}
                </p>
              )}
              {prayerContext === "solo" && activeStep.posture === "qiyam" && playlistIds.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 text-[11px]" data-testid="solo-playlist-bar">
                  <span className="text-muted-foreground">Solo Playlist:</span>
                  {playlistIds.map((cid, idx) => {
                    const ch = chapters?.find((c) => c.id === cid);
                    const isCurrent = cid === chapterId;
                    return (
                      <button
                        key={`${cid}-${idx}`}
                        type="button"
                        onClick={() => navigateVerse(cid, 1)}
                        className={`rounded-full px-2 py-0.5 transition-colors ${
                          isCurrent
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "border border-border/70 text-foreground/80 hover:border-primary/50"
                        }`}
                      >
                        R{idx + 1}: {ch?.nameSimple ?? `Surah ${cid}`}
                      </button>
                    );
                  })}
                </div>
              )}
              {lastSpokenCue && (
                <p className="text-[11px] font-mono text-accent mt-1" data-testid="text-spoken-cue">
                  {lastSpokenCue}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Simplified Arched Verse HUD — lowered by default, glides up on hover */}
          <section
            className={`hud-verse relative arch border px-5 md:px-10 pt-8 pb-5 transition-all duration-500 ease-out translate-y-6 hover:translate-y-0 focus-within:translate-y-0 ${
              mosque
                ? "bg-transparent border-foreground/10"
                : activeSurface.archClass
            }`}
          >
            {!!verses?.length && quran.saved && (quran.offline || quran.fromCache) && (
              <div
                role="status"
                data-testid="offline-status"
                className="mb-3 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-accent"
              >
                {quran.offline ? "Offline · Saved text" : "Showing saved text"}
              </div>
            )}
            {quran.failed && !verses ? (
              <div className="text-center py-10">
                <p className="font-display text-lg">
                  {missingOfflineText
                    ? "This translation of the surah isn’t saved on this device. Open a saved surah in Settings or reconnect."
                    : "The verses did not arrive."}
                </p>
                {missingOfflineText && quran.savedChapters.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
                    <span className="text-muted-foreground">Saved surahs:</span>
                    {quran.savedChapters.slice(0, 8).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => navigateVerse(id, 1)}
                        className="rounded-full border border-border px-2 py-0.5 hover:border-primary/60 hover:text-primary"
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  data-testid="button-retry-verses"
                  onClick={() => quran.retry()}
                  className={`${pillBtn} mt-4`}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Try again
                </button>
              </div>
            ) : (
              <VerseDisplay
                verse={verse}
                textScale={textScale}
                rtlTranslation={selectedTranslation?.rtl ?? false}
                showTransliteration={showTransliteration}
                translationSourceNote={selectedTranslation?.fallbackNote ?? null}
              />
            )}

            {/* Minimal verse navigation */}
            <div className="hud-verse-nav mt-6 flex items-center justify-center gap-2.5">
              <button
                data-testid="button-prev-verse"
                disabled={!verse || index <= 0}
                onClick={() => navigateVerse(chapterId, index)}
                className={pillBtn}
                aria-label="Previous ayah"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                data-testid="button-bookmark"
                disabled={!verse || createBookmark.isPending}
                onClick={bookmark}
                className={pillBtn}
              >
                <Bookmark className="h-3.5 w-3.5" /> {createBookmark.isPending ? "Saving" : "Save ayah"}
              </button>
              <button
                data-testid="button-next-verse"
                disabled={!verses || index >= verses.length - 1}
                onClick={() => navigateVerse(chapterId, index + 2)}
                className={pillBtn}
                aria-label="Next ayah"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {next && (
              <div
                className="mt-5 border-t border-border/40 pt-3.5 text-center"
                data-testid="text-next-verse"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mr-2">
                  Next · {next.verseKey}
                </span>
                <p dir="rtl" lang="ar" className="font-arabic text-base md:text-lg text-foreground/45 line-clamp-1">
                  {next.textUthmani}
                </p>
              </div>
            )}

            {(listening || transcript) && (
              <div className="mt-3 text-center text-xs text-muted-foreground font-mono" data-testid="text-transcript">
                <span dir="rtl" className="font-arabic text-sm">{transcript || "…"}</span>
                {confidence != null && <span className="ml-2">match {(confidence * 100).toFixed(0)}%</span>}
                {match.isPending && <span className="ml-2 breathe inline-block">matching</span>}
              </div>
            )}
          </section>
        </main>
        <div className="hud-avatar pb-16 lg:pb-0">{renderAvatar()}</div>
      </div>

      {/* BOTTOM-RIGHT: Settings & Quick Controls Corner Dock */}
      <div className="fixed bottom-3 right-3 z-40 flex max-w-[calc(100vw-24px)] flex-col items-end gap-2">
        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              data-testid="panel-hud-settings"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="w-[330px] max-w-[calc(100vw-24px)] max-h-[74dvh] overflow-y-auto rounded-2xl border border-border/85 bg-card/95 backdrop-blur-xl p-4 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary font-semibold">
                  HUD Settings
                </span>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-full p-1 text-muted-foreground hover:text-foreground"
                  aria-label="Close settings"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Keep Screen Awake */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/40 px-3 py-2">
                <span className="text-xs text-foreground/85">Keep screen awake</span>
                <button
                  type="button"
                  data-testid="button-screen-awake"
                  aria-label="Keep screen awake"
                  aria-pressed={screenAwake.enabled}
                  disabled={!screenAwake.supported}
                  onClick={screenAwake.toggle}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors disabled:opacity-45 ${
                    screenAwake.enabled
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {screenAwakeStatus}
                </button>
              </div>

              {/* Text Size */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-1.5">
                  <Type className="h-3.5 w-3.5 text-primary" /> HUD Text Size
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-full border border-border p-1">
                  {TEXT_SCALES.map((s) => (
                    <button
                      key={s.value}
                      data-testid={`button-size-${s.value}`}
                      onClick={() => setTextScale(s.value)}
                      className={`rounded-full py-1 text-xs font-semibold transition-colors ${
                        textScale === s.value
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* HUD Surface / Background */}
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-1.5">
                  HUD Background
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-full border border-border p-1">
                  {HUD_SURFACES.map((s) => (
                    <button
                      key={s.value}
                      data-testid={`button-surface-${s.value}`}
                      onClick={() => setHudSurface(s.value)}
                      className={`rounded-full py-1 text-[11px] font-medium transition-colors ${
                        hudSurface === s.value
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prayer Setting: Loud Congregation / Silent Congregation / Solo Playlist */}
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-1.5">
                  Prayer Setting
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-full border border-border p-1">
                  {[
                    { value: "congregation-loud" as PrayerContext, label: "Loud" },
                    { value: "congregation-silent" as PrayerContext, label: "Silent" },
                    { value: "solo" as PrayerContext, label: "Solo" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      data-testid={`button-context-${opt.value}`}
                      onClick={() => {
                        const enteringSolo = opt.value === "solo" && prayerContext !== "solo";
                        setPrayerContext(opt.value);
                        if (enteringSolo) queueSolo(rakat);
                      }}
                      className={`rounded-full py-1 text-[11px] font-medium transition-colors ${
                        prayerContext === opt.value
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {prayerContext === "congregation-silent" && (
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    {getSilentCongregationGuidance(madhhab, rakat)}
                  </p>
                )}
              </div>

              {/* Solo / Suggested Surah Playlist */}
              {(prayerContext === "solo" || prayerContext === "congregation-silent") && (
                <div className="rounded-xl border border-border/70 bg-background/40 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.16em] text-primary">
                      <ListMusic className="h-3.5 w-3.5" /> Surah Playlist
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!playlistIds.includes(chapterId)) {
                          setPlaylistIds([...playlistIds, chapterId]);
                          toast({ title: "Added to playlist", description: `Surah ${chapterId} queued` });
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px] hover:border-primary/60 hover:text-primary"
                    >
                      <Plus className="h-3 w-3" /> Add current
                    </button>
                  </div>

                  {/* Quick curated playlist presets */}
                  <div className="flex flex-wrap gap-1">
                    {SOLO_PLAYLIST_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPlaylistIds(preset.chapterIds);
                          const target =
                            prayerContext === "solo"
                              ? preset.chapterIds[(rakat - 1) % preset.chapterIds.length]
                              : preset.chapterIds[0];
                          if (target) navigateVerse(target, 1);
                          toast({ title: preset.name, description: preset.description });
                        }}
                        className="rounded-full border border-border/70 px-2 py-0.5 text-[10px] text-muted-foreground hover:text-primary hover:border-primary/50"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>

                  {/* Active playlist items */}
                  <div className="space-y-1">
                    {playlistIds.map((cid, idx) => {
                      const ch = chapters?.find((c) => c.id === cid);
                      return (
                        <div
                          key={`${cid}-${idx}`}
                          className="flex items-center justify-between rounded-lg bg-card/60 px-2.5 py-1.5 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              navigateVerse(cid, 1);
                              setSettingsOpen(false);
                            }}
                            className="text-left hover:text-primary truncate"
                          >
                            <span className="font-mono text-[10px] text-muted-foreground mr-1.5">R{idx + 1}</span>
                            {ch ? `${ch.id}. ${ch.nameSimple}` : `Surah ${cid}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPlaylistIds(playlistIds.filter((_, i) => i !== idx))}
                            className="text-muted-foreground hover:text-destructive ml-2"
                            aria-label="Remove from playlist"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Prayer Type */}
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-1.5">
                  Prayer Type
                </div>
                <Select value={prayerType} onValueChange={(v) => handlePrayerTypeChange(v as PrayerType)}>
                  <SelectTrigger data-testid="select-prayer-type" className="w-full rounded-xl bg-background/60">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PRAYER_TYPES) as PrayerType[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {PRAYER_TYPES[key].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground mt-1">{prayerInfo.description}</p>
                {prayerInfo.rakatOptions.length > 1 && (
                  <div className="mt-2 flex rounded-full border border-border p-1 text-xs">
                    {prayerInfo.rakatOptions.map((n) => (
                      <button
                        key={n}
                        data-testid={`button-rakats-${n}`}
                        onClick={() => {
                          if (n !== total) {
                            setTotal(n);
                            resetPrayer();
                          }
                        }}
                        className={`flex-1 rounded-full py-1 transition-colors ${
                          total === n ? "bg-secondary text-primary font-semibold" : "text-muted-foreground"
                        }`}
                      >
                        {n} rakats
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* School of Islam (Madhhab) */}
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-1.5">
                  School (Madhhab)
                </div>
                <Select value={madhhab} onValueChange={(v) => handleMadhhabChange(v as Madhhab)}>
                  <SelectTrigger data-testid="select-madhhab" className="w-full rounded-xl bg-background/60">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(MADHHABS) as Madhhab[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {MADHHABS[key].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground mt-1">{madhhabInfo.handNote}</p>
              </div>

              {/* Translation Language */}
              {translations && (
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-1.5">
                    <Languages className="h-3.5 w-3.5 text-primary" /> Translation Language
                  </div>
                  <Select value={langCode} onValueChange={(v) => setLangCode(v)}>
                    <SelectTrigger data-testid="select-language" className="w-full rounded-xl bg-background/60">
                      <SelectValue placeholder="Language" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {translations.map((t) => (
                        <SelectItem key={t.code} value={t.code}>
                          {t.label} ({t.nativeLabel})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex items-center justify-between rounded-xl border border-border/70 bg-background/40 px-3 py-2">
                    <span className="text-xs text-foreground/85">Show Transliteration</span>
                    <button
                      type="button"
                      data-testid="button-toggle-translit"
                      onClick={() => setShowTransliteration(!showTransliteration)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                        showTransliteration
                          ? "bg-primary text-primary-foreground"
                          : "border border-border text-muted-foreground"
                      }`}
                    >
                      {showTransliteration ? "On" : "Off"}
                    </button>
                  </div>
                </div>
              )}

              {/* Offline reading availability */}
              <div data-testid="offline-availability" className="rounded-xl border border-border/70 bg-background/40 px-3 py-2">
                <p className="text-xs font-medium text-foreground/85">
                  {quranBusy
                    ? "Checking saved Quran text…"
                    : quran.saved
                      ? "Saved for offline reading"
                      : verses
                        ? "Offline saving is unavailable or storage is full on this device."
                        : "No saved copy of this surah is currently available."}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Opened surahs are stored by translation on this device. Audio, rooms, and live features require internet.
                </p>
              </div>

              {/* Surah & Ayah */}
              <div className="grid grid-cols-[1fr_92px] gap-2">
                <Select
                  value={String(chapterId)}
                  onValueChange={(v) => navigateVerse(Number(v), 1)}
                >
                  <SelectTrigger data-testid="select-chapter" className="rounded-xl bg-background/60">
                    <SelectValue placeholder="Choose surah" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {chapters?.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.id}. {c.nameSimple}{quran.savedChapters.includes(c.id) ? " · Saved" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {verses && (
                  <Select value={String(index + 1)} onValueChange={(v) => navigateVerse(chapterId, Number(v))}>
                    <SelectTrigger data-testid="select-verse" className="rounded-xl bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {verses.map((v) => (
                        <SelectItem key={v.id} value={String(v.verseNumber)}>
                          Ayah {v.verseNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Prayer posture controls */}
              <div className="flex gap-2">
                <button
                  data-testid="button-next-posture"
                  onClick={advancePosture}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-primary-foreground py-2 text-xs font-semibold"
                >
                  <StepForward className="h-3.5 w-3.5" /> Next movement
                </button>
                <button
                  data-testid="button-reset-prayer"
                  onClick={resetPrayer}
                  className={pillBtn}
                  aria-label="Reset prayer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Demo Recitation Presets */}
              <div className="border-t border-border/60 pt-3">
                <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
                  Demo Recitation
                </div>
                {demo ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-background/50 p-2.5">
                    <div>
                      <p className="text-xs font-semibold">{demo.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        Ayah {verse?.verseNumber} of {demo.fromVerse}–{demo.toVerse}
                      </p>
                    </div>
                    <button data-testid="button-stop-demo" onClick={stopDemo} className={pillBtn}>
                      <Square className="h-3 w-3" /> Stop
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {presets.data?.map((p) => (
                      <button
                        key={p.id}
                        data-testid={`button-demo-${p.id}`}
                        onClick={() => startDemo(p)}
                        className="w-full text-left rounded-xl px-2.5 py-2 hover:bg-secondary/80 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Play className="h-3 w-3 text-primary shrink-0" />
                          <span className="text-xs font-medium">{p.title}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground pl-5 line-clamp-1">
                          {p.subtitle}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <ApiAttribution compact />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Always-accessible compact corner dock pills */}
        <div className="flex items-center gap-1.5">
          {(!mosque || demo) && (
            <button
              data-testid="button-quick-demo"
              onClick={() => {
                if (demo) {
                  stopDemo();
                } else if (presets.data && presets.data.length > 0) {
                  startDemo(presets.data[0]);
                }
              }}
              disabled={!demo && !presets.data?.length}
              className={`${pillBtn} ${demo ? "border-accent text-accent bg-accent/10" : "border-primary/40 text-primary"}`}
              title={demo ? "Stop recitation demo" : "Start 1-tap live recitation demo"}
            >
              {demo ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-accent breathe" />
                  <Square className="h-3 w-3" />
                  <span>Stop Demo</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Demo</span>
                </>
              )}
            </button>
          )}

          {(!mosque || listening) && (
            <button
              data-testid="button-mic"
              onClick={listening ? stopListening : startListening}
              className={`${pillBtn} ${listening ? "border-accent text-accent" : ""}`}
              title="Live Arabic listening"
              aria-label={listening ? "Stop listening" : "Listen"}
            >
              {listening ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-accent breathe" />
                  <MicOff className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Listen</span>
                </>
              )}
            </button>
          )}

          <button
            data-testid="button-mosque-mode"
            onClick={mosque ? exitImmersive : enterImmersive}
            className={pillBtn}
            title={mosque ? "Exit immersive mode" : "Enter immersive mode"}
            aria-label={mosque ? "Exit immersive mode" : "Enter immersive mode"}
            aria-pressed={mosque}
          >
            {mosque ? (
              <>
                <Minimize className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Exit</span>
              </>
            ) : (
              <>
                <Maximize className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Immersive</span>
              </>
            )}
          </button>

          {!mosque && (
            <button
              data-testid="button-open-settings"
              onClick={() => setSettingsOpen(!settingsOpen)}
              className={`${pillBtn} ${settingsOpen ? "border-primary text-primary bg-primary/15" : "border-primary/40 text-primary"}`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>Settings</span>
            </button>
          )}
        </div>
      </div>
    </Shell>
  );
}
