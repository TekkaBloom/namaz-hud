import { AnimatePresence, motion } from "framer-motion";
import type { PrayerPosture, QuranVerse } from "@workspace/api-client-react";
import { POSTURES } from "@/lib/prayer";

export type HudTextScale = "sm" | "md" | "lg" | "xl";

const ARABIC_SCALE: Record<HudTextScale, string> = {
  sm: "text-2xl md:text-3xl",
  md: "text-3xl md:text-4xl",
  lg: "text-4xl md:text-5xl",
  xl: "text-5xl md:text-6xl",
};

const TRANS_SCALE: Record<HudTextScale, string> = {
  sm: "text-sm md:text-base",
  md: "text-base md:text-lg",
  lg: "text-lg md:text-xl",
  xl: "text-xl md:text-2xl",
};

const TRANSLIT_SCALE: Record<HudTextScale, string> = {
  sm: "text-xs md:text-sm",
  md: "text-sm md:text-base",
  lg: "text-base md:text-lg",
  xl: "text-lg md:text-xl",
};

export function VerseDisplay({
  verse,
  large = false,
  textScale,
  rtlTranslation = false,
  showTransliteration = true,
  translationSourceNote,
}: {
  verse: QuranVerse | null | undefined;
  large?: boolean;
  textScale?: HudTextScale;
  rtlTranslation?: boolean;
  showTransliteration?: boolean;
  translationSourceNote?: string | null;
}) {
  const effectiveScale: HudTextScale = textScale ?? (large ? "xl" : "md");

  return (
    <AnimatePresence mode="wait">
      {verse ? (
        <motion.div key={`${verse.verseKey}-${verse.translation.slice(0, 12)}`}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="hud-verse-body text-center">
          <div className="flex items-center justify-center gap-3 mb-4 font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
            <span data-testid="text-verse-key">{verse.chapterName} · {verse.verseKey}</span>
            <span className="h-px w-6 bg-border" />
            <span>Juz {verse.juzNumber}</span>
          </div>
          <p dir="rtl" lang="ar" data-testid="text-arabic"
            className={`font-arabic lantern-glow text-foreground leading-[1.85] ${ARABIC_SCALE[effectiveScale]}`}>
            {verse.textUthmani}
          </p>
          {showTransliteration && verse.transliteration && (
            <p
              data-testid="text-transliteration"
              className={`italic text-primary/85 mt-3 mx-auto max-w-2xl tracking-wide ${TRANSLIT_SCALE[effectiveScale]}`}
            >
              {verse.transliteration}
            </p>
          )}
          <p
            dir={rtlTranslation ? "rtl" : "ltr"}
            data-testid="text-translation"
            className={`${rtlTranslation ? "font-arabic leading-[2.0]" : "font-display font-light leading-relaxed"} text-foreground/85 mt-4 mx-auto max-w-2xl ${TRANS_SCALE[effectiveScale]}`}
          >
            {verse.translation}
          </p>
          {translationSourceNote && (
            <p className="mt-2 text-[11px] text-muted-foreground/80" data-testid="text-translation-note">
              {translationSourceNote}
            </p>
          )}
          {verse.theme && (
            <div data-testid="text-theme" className="mt-4 inline-flex items-center gap-2 rounded-full border border-accent/30 px-3 py-1 text-xs text-accent">
              <span className="h-1 w-1 rounded-full bg-accent" /> {verse.theme}
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5 py-6">
          <div className="h-12 w-3/4 mx-auto rounded-lg bg-muted animate-pulse" />
          <div className="h-12 w-2/3 mx-auto rounded-lg bg-muted animate-pulse" />
          <div className="h-5 w-1/2 mx-auto rounded bg-muted/70 animate-pulse" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PosturePanel({ posture, rakat, total }: { posture: PrayerPosture; rakat: number; total: number }) {
  const p = POSTURES[posture];
  return (
    <div className="rounded-2xl border border-border/70 bg-card/60 p-5">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">Rakat</span>
        <span data-testid="text-rakat" className="font-display text-3xl text-primary">{rakat}<span className="text-base text-muted-foreground"> / {total}</span></span>
      </div>
      <div className="mt-3 flex gap-1">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-700 ${i < rakat ? "bg-primary" : "bg-muted"}`} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={posture} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.6 }} className="mt-5">
          <div className="text-xs text-accent font-mono uppercase tracking-widest" data-testid="text-posture">{p.label} · {p.cue}</div>
          <p dir="rtl" lang="ar" className="font-arabic text-2xl mt-2 text-foreground">{p.arabic}</p>
          <p className="text-sm text-foreground/80 italic font-display">{p.dhikr}</p>
          <p className="text-sm text-muted-foreground mt-1">{p.meaning}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
