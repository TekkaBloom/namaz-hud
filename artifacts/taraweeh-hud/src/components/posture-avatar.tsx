import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { POSTURES, type ExtendedPosture, type HandStyle } from "@/lib/prayer";

type AvatarGender = "male" | "female";

function PostureSilhouette({
  posture,
  gender,
  handStyle = "folded",
}: {
  posture: ExtendedPosture;
  gender: AvatarGender;
  handStyle?: HandStyle;
}) {
  const isFemale = gender === "female";

  return (
    <svg
      viewBox="0 0 120 100"
      className="h-16 w-20 overflow-visible"
      aria-label={`${gender} prayer posture: ${POSTURES[posture].label}`}
    >
      {/* Prayer mat baseline */}
      <line x1="14" y1="88" x2="106" y2="88" stroke="hsl(var(--primary) / 0.45)" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="91" x2="98" y2="91" stroke="hsl(var(--primary) / 0.2)" strokeWidth="1" strokeLinecap="round" />

      {posture === "takbeer" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="60" cy="20" r="7.5" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale ? (
            <path d="M52.5 20 C51 28 50 36 48 44 L72 44 C70 36 69 28 67.5 20" fill="hsl(var(--primary) / 0.14)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="2" />
          ) : (
            <path d="M53.5 16.5 C55 12.5 65 12.5 66.5 16.5" fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary))" strokeWidth="2" />
          )}
          {isFemale ? (
            <path d="M51 32 L45 86 L75 86 L69 32 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          ) : (
            <path d="M52 30 L49 86 L71 86 L68 30 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          )}
          {/* Both hands raised to ears/shoulders */}
          <path d="M51 34 L40 28 L43 18" stroke="hsl(var(--accent))" strokeWidth="2.6" />
          <path d="M69 34 L80 28 L77 18" stroke="hsl(var(--accent))" strokeWidth="2.6" />
        </g>
      )}

      {posture === "qiyam" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="60" cy="20" r="7.5" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale ? (
            <path d="M52.5 20 C51 28 50 36 48 44 L72 44 C70 36 69 28 67.5 20" fill="hsl(var(--primary) / 0.14)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="2" />
          ) : (
            <path d="M53.5 16.5 C55 12.5 65 12.5 66.5 16.5" fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary))" strokeWidth="2" />
          )}
          {isFemale ? (
            <path d="M51 32 L45 86 L75 86 L69 32 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          ) : (
            <path d="M52 30 L49 86 L71 86 L68 30 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          )}
          {handStyle === "sides" ? (
            <>
              <path d="M51 34 L45 58" stroke="hsl(var(--foreground))" />
              <path d="M69 34 L75 58" stroke="hsl(var(--foreground))" />
            </>
          ) : (
            <>
              <path d="M52 34 L46 46 L59 48" stroke="hsl(var(--foreground))" />
              <path d="M68 34 L74 46 L61 48" stroke="hsl(var(--foreground))" />
            </>
          )}
        </g>
      )}

      {posture === "qunoot" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="60" cy="20" r="7.5" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale ? (
            <path d="M52.5 20 C51 28 50 36 48 44 L72 44 C70 36 69 28 67.5 20" fill="hsl(var(--primary) / 0.14)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="2" />
          ) : (
            <path d="M53.5 16.5 C55 12.5 65 12.5 66.5 16.5" fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary))" strokeWidth="2" />
          )}
          {isFemale ? (
            <path d="M51 32 L45 86 L75 86 L69 32 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          ) : (
            <path d="M52 30 L49 86 L71 86 L68 30 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          )}
          {/* Both palms raised open in dua */}
          <path d="M51 34 L42 44 L48 39" stroke="hsl(var(--accent))" strokeWidth="2.5" />
          <path d="M69 34 L78 44 L72 39" stroke="hsl(var(--accent))" strokeWidth="2.5" />
          <path d="M46 37 Q60 32 74 37" stroke="hsl(var(--accent) / 0.55)" strokeWidth="1.4" strokeDasharray="2 2" />
        </g>
      )}

      {posture === "ruku" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="34" cy="40" r="7" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale ? (
            <path d="M35 33 C42 33 48 36 52 44 L40 48 C36 46 33 44 31 42" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="2" />
          ) : (
            <path d="M29 36 C30 32 37 32 39 35" fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary))" strokeWidth="2" />
          )}
          <path d="M41 42 L74 44" stroke="hsl(var(--primary))" strokeWidth="4" />
          {isFemale ? (
            <path d="M74 44 L80 86 L64 86 L66 46 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          ) : (
            <path d="M74 44 L76 86 M69 44 L69 86" stroke="hsl(var(--primary))" strokeWidth="3" />
          )}
          <path d="M48 44 L54 64 L68 65" stroke="hsl(var(--foreground))" />
        </g>
      )}

      {posture === "itidal" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="60" cy="20" r="7.5" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale ? (
            <path d="M52.5 20 C51 28 50 36 48 44 L72 44 C70 36 69 28 67.5 20" fill="hsl(var(--primary) / 0.14)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="2" />
          ) : (
            <path d="M53.5 16.5 C55 12.5 65 12.5 66.5 16.5" fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary))" strokeWidth="2" />
          )}
          {isFemale ? (
            <path d="M51 32 L45 86 L75 86 L69 32 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          ) : (
            <path d="M52 30 L49 86 L71 86 L68 30 Z" fill="hsl(var(--primary) / 0.12)" stroke="hsl(var(--primary))" />
          )}
          <path d="M51 34 L45 58" stroke="hsl(var(--foreground))" />
          <path d="M69 34 L75 58" stroke="hsl(var(--foreground))" />
        </g>
      )}

      {posture === "sujud" && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="34" cy="79" r="6.5" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale && (
            <path d="M35 73 C44 68 54 64 62 66 L54 80 L38 82" fill="hsl(var(--primary) / 0.14)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="1.8" />
          )}
          <path
            d={isFemale ? "M40 76 C50 62 66 56 76 68 L84 85 L68 86" : "M40 76 C52 56 68 50 78 66 L86 85 L68 86"}
            fill="hsl(var(--primary) / 0.12)"
            stroke="hsl(var(--primary))"
          />
          <path d="M46 72 L40 86 L31 86" stroke="hsl(var(--foreground))" />
          <path d="M84 85 L92 86" stroke="hsl(var(--foreground))" />
        </g>
      )}

      {(posture === "jalsa" || posture === "istiraha" || posture === "tashahhud" || posture === "taslim") && (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="62" cy="36" r="7.5" fill="hsl(var(--primary) / 0.16)" stroke="hsl(var(--primary))" />
          {isFemale ? (
            <path d="M54.5 36 C53 45 51 54 48 62 L75 62 C73 54 71 45 69.5 36" fill="hsl(var(--primary) / 0.14)" stroke="hsl(var(--primary) / 0.85)" strokeWidth="2" />
          ) : (
            <path d="M55.5 32.5 C57 28.5 67 28.5 68.5 32.5" fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary))" strokeWidth="2" />
          )}
          <path
            d={isFemale ? "M53 46 L46 84 L82 84 L74 46 Z" : "M54 45 L50 84 L80 84 L72 45 Z"}
            fill="hsl(var(--primary) / 0.12)"
            stroke="hsl(var(--primary))"
          />
          <path d="M48 84 L38 84 C36 84 36 78 44 76 L56 76" stroke="hsl(var(--primary))" />
          <path d="M56 50 L46 68 L39 70" stroke="hsl(var(--foreground))" />
          {posture === "istiraha" && (
            /* Subtle upward cue indicating brief rest before rising */
            <path d="M90 66 L90 48 M85 53 L90 48 L95 53" stroke="hsl(var(--accent))" strokeWidth="2" />
          )}
          {posture === "tashahhud" && (
            <path d="M39 70 L34 64" stroke="hsl(var(--accent))" strokeWidth="2.8" />
          )}
          {posture === "taslim" && (
            <>
              <path d="M48 34 C44 35 42 38 44 41" stroke="hsl(var(--accent))" strokeWidth="1.8" />
              <path d="M76 34 C80 35 82 38 80 41" stroke="hsl(var(--accent))" strokeWidth="1.8" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

export type HudSurface = "clear" | "ink" | "emerald" | "obsidian";

const AVATAR_SURFACE: Record<HudSurface, string> = {
  clear: "bg-transparent border-foreground/20 backdrop-blur-sm shadow-none",
  ink: "bg-card/90 border-border/80 backdrop-blur-md shadow-2xl",
  emerald: "bg-[hsl(168_32%_8%/0.86)] border-[hsl(168_40%_28%/0.6)] backdrop-blur-md shadow-2xl",
  obsidian: "bg-[hsl(220_18%_6%/0.9)] border-white/15 backdrop-blur-md shadow-2xl",
};

export function PostureCornerAvatar({
  ar = false,
  posture,
  rakat,
  total,
  labelOverride,
  cueOverride,
  rakatLabelOverride,
  handStyle = "folded",
  surface = "clear",
  onAdvance,
  compact = false,
}: {
  posture: ExtendedPosture;
  rakat: number;
  total: number;
  labelOverride?: string;
  cueOverride?: string;
  rakatLabelOverride?: string;
  handStyle?: HandStyle;
  surface?: HudSurface;
  onAdvance?: () => void;
  compact?: boolean;
  ar?: boolean;
}) {
  const [gender, setGender] = useState<AvatarGender>(() => {
    if (typeof window === "undefined") return "male";
    const saved = window.localStorage.getItem("noor-avatar-gender");
    return saved === "female" ? "female" : "male";
  });

  useEffect(() => {
    window.localStorage.setItem("noor-avatar-gender", gender);
  }, [gender]);

  const info = POSTURES[posture];

  if (ar) {
    return (
      <button
        type="button"
        data-testid="widget-posture-avatar"
        className="ar-avatar"
        onClick={onAdvance ?? undefined}
        disabled={!onAdvance}
        aria-label={`${labelOverride ?? info.label}, ${rakatLabelOverride ?? `Rakat ${rakat}/${total}`}${onAdvance ? ', next movement' : ''}`}
      >
        <motion.span key={posture} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <PostureSilhouette posture={posture} gender={gender} handStyle={handStyle} />
        </motion.span>
        <span data-testid="avatar-rakat-count">{rakatLabelOverride ?? `Rakat ${rakat}/${total}`}</span>
      </button>
    );
  }

  return (
    <div
      data-testid="widget-posture-avatar"
      className={`${
        onAdvance
          ? "relative mx-auto mt-3 sm:fixed sm:bottom-3 sm:left-3 sm:z-40"
          : "relative mx-auto my-3 lg:fixed lg:bottom-3 lg:left-3 lg:z-40"
      } rounded-2xl border transition-all duration-500 ${AVATAR_SURFACE[surface]} ${
        compact ? "p-2.5 w-[156px]" : "p-2.5 w-[172px]"
      }`}
    >
      {/* Rakat count + Male / Female toggle */}
      <div className="avatar-meta flex items-center justify-between gap-1 mb-1.5">
        <span
          className="font-mono text-[10px] tracking-[0.12em] uppercase text-primary font-semibold whitespace-nowrap truncate"
          data-testid="avatar-rakat-count"
        >
          {rakatLabelOverride ?? `Rakat ${rakat}/${total}`}
        </span>
        <div className="inline-flex rounded-full border border-border/80 bg-background/60 p-0.5 text-[10px] shrink-0">
          <button
            type="button"
            data-testid="button-avatar-male"
            onClick={() => setGender("male")}
            className={`rounded-full px-1.5 py-0.5 transition-colors ${
              gender === "male" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            M
          </button>
          <button
            type="button"
            data-testid="button-avatar-female"
            onClick={() => setGender("female")}
            className={`rounded-full px-1.5 py-0.5 transition-colors ${
              gender === "female" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            F
          </button>
        </div>
      </div>

      {/* Animated posture silhouette */}
      <button
        type="button"
        onClick={onAdvance}
        disabled={!onAdvance}
        title={onAdvance ? "Tap to advance to next prayer movement" : `${labelOverride ?? info.label}`}
        className="avatar-advance w-full flex flex-col items-center rounded-xl bg-background/40 border border-border/50 py-1.5 px-2 transition-colors hover:border-primary/40 disabled:cursor-default"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${gender}-${posture}-${handStyle}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-center"
          >
            <PostureSilhouette posture={posture} gender={gender} handStyle={handStyle} />
          </motion.div>
        </AnimatePresence>

        <div className="mt-1 text-center w-full">
          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-accent truncate" data-testid="avatar-posture-label">
            {labelOverride ?? info.label}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            {cueOverride ?? info.cue}
          </div>
        </div>
      </button>
    </div>
  );
}
