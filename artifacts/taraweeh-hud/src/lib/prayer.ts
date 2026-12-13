import type { PrayerPosture } from "@workspace/api-client-react";

export type ExtendedPosture =
  | PrayerPosture
  | "takbeer"
  | "qunoot"
  | "istiraha";

export type PrayerType = "taraweeh" | "witr" | "fard" | "eid" | "janazah";
export type Madhhab = "hanafi" | "shafii" | "maliki" | "hanbali" | "jafari";
export type HandStyle = "folded" | "sides";
export type PrayerContext = "congregation-loud" | "congregation-silent" | "solo";

export interface SurahPlaylistPreset {
  id: string;
  name: string;
  description: string;
  chapterIds: number[];
}

export const SOLO_PLAYLIST_PRESETS: SurahPlaylistPreset[] = [
  {
    id: "three-quls",
    name: "Three Quls (Protection)",
    description: "Al-Ikhlas, Al-Falaq, An-Nas — ideal for Witr or short Taraweeh rakats",
    chapterIds: [112, 113, 114],
  },
  {
    id: "comfort-ease",
    name: "Comfort & Ease",
    description: "Ad-Duha & Ash-Sharh — soothing pair for solo night prayer",
    chapterIds: [93, 94],
  },
  {
    id: "short-sunnah",
    name: "Short Daily Pair",
    description: "Al-Asr, Al-Kawthar & Al-Ikhlas — quick memorized flow for Fard",
    chapterIds: [103, 108, 112],
  },
  {
    id: "ramadan-nights",
    name: "Ramadan Odd Nights",
    description: "Al-Mulk, Al-Qadr & Al-Ikhlas — reflective late-night sequence",
    chapterIds: [67, 97, 112],
  },
];

export function getSilentCongregationGuidance(madhhab: Madhhab, rakat: number): string {
  if (madhhab === "hanafi") {
    return "Silent congregation (Hanafi): Follow the imam silently with calm presence — the imam's recitation suffices for the follower. Focus on humility and dhikr.";
  }
  if (madhhab === "shafii") {
    return rakat <= 2
      ? "Silent congregation (Shafi'i): Recite Surah Al-Fatiha quietly to yourself, followed by a short surah if time permits."
      : "Silent congregation (Shafi'i): Recite Surah Al-Fatiha quietly to yourself in rakats 3 and 4.";
  }
  if (madhhab === "jafari") {
    return "Silent congregation (Ja'fari): In silent rakats (1–2 of Dhuhr/Asr), the imam's recitation suffices; in rakats 3–4 recite Tasbihat al-Arba'ah or Al-Fatiha quietly.";
  }
  return rakat <= 2
    ? `Silent congregation (${MADHHABS[madhhab].label}): Recite Surah Al-Fatiha quietly, then a short surah in rakats 1 and 2.`
    : `Silent congregation (${MADHHABS[madhhab].label}): Recite Surah Al-Fatiha quietly to yourself in rakats 3 and 4.`;
}

export interface PostureMeta {
  label: string;
  arabic: string;
  dhikr: string;
  meaning: string;
  cue: string;
}

export interface PrayerStep {
  posture: ExtendedPosture;
  badge?: string;
  label: string;
  arabic: string;
  dhikr: string;
  meaning: string;
  cue: string;
  gestureNote?: string;
}

export const POSTURES: Record<ExtendedPosture, PostureMeta> = {
  takbeer: {
    label: "Takbeer",
    arabic: "اللَّهُ أَكْبَرُ",
    dhikr: "Allahu Akbar",
    meaning: "Allah is the Greatest. Raise both hands softly to ears or shoulders.",
    cue: "Raise hands",
  },
  qiyam: {
    label: "Qiyam",
    arabic: "قِيَام · آمِين",
    dhikr: "Al-Fatiha & Surah — say Ameen after Al-Fatiha",
    meaning: "Stand calmly and follow the recitation. Say Ameen softly after 'wa lad-dalleen'.",
    cue: "Standing",
  },
  qunoot: {
    label: "Dua Qunoot",
    arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ",
    dhikr: "Allahummah-dini feeman hadayt...",
    meaning: "O Allah, guide me among those You have guided. Raise both palms open in supplication.",
    cue: "Palms raised",
  },
  ruku: {
    label: "Ruku",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    dhikr: "Subhana Rabbiyal-Adheem",
    meaning: "Glory be to my Lord, the Most Great.",
    cue: "Bowing",
  },
  itidal: {
    label: "I'tidal",
    arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ · رَبَّنَا وَلَكَ الْحَمْدُ",
    dhikr: "Sami'Allahu liman hamidah — Rabbana wa lakal-hamd",
    meaning: "Allah hears whoever praises Him. Our Lord, to You belongs all praise.",
    cue: "Rising upright",
  },
  sujud: {
    label: "Sujud",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    dhikr: "Subhana Rabbiyal-A'la",
    meaning: "Glory be to my Lord, the Most High.",
    cue: "Prostration",
  },
  jalsa: {
    label: "Jalsa",
    arabic: "رَبِّ اغْفِرْ لِي",
    dhikr: "Rabbighfir li",
    meaning: "My Lord, forgive me. Sit calmly between the two prostrations.",
    cue: "Sitting between sujud",
  },
  istiraha: {
    label: "Jalsat al-Istiraha",
    arabic: "جَلْسَةُ الاِسْتِرَاحَة",
    dhikr: "Brief pause sitting after the 2nd sujud",
    meaning: "Rest seated for a moment after the second prostration before rising to the next rakat.",
    cue: "Post-sujud sit",
  },
  tashahhud: {
    label: "Tashahhud",
    arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ",
    dhikr: "At-tahiyyatu lillahi was-salawatu wat-tayyibat",
    meaning: "All greetings, prayers, and good words are for Allah. Raise the right index finger at Shahadah.",
    cue: "Seated testimony",
  },
  taslim: {
    label: "Taslim",
    arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    dhikr: "As-salamu alaykum wa rahmatullah",
    meaning: "Peace and mercy of Allah be upon you. Turn head gently to the right, then left.",
    cue: "Closing salam",
  },
};

export const POSTURE_ORDER: PrayerPosture[] = ["qiyam", "ruku", "itidal", "sujud", "jalsa", "tashahhud", "taslim"];

export const PRAYER_TYPES: Record<
  PrayerType,
  { label: string; shortLabel: string; defaultRakats: number; rakatOptions: number[]; description: string }
> = {
  taraweeh: {
    label: "Taraweeh",
    shortLabel: "Taraweeh",
    defaultRakats: 8,
    rakatOptions: [8, 20],
    description: "Night Ramadan prayer prayed in pairs of 2 rakats",
  },
  witr: {
    label: "Witr (with Qunoot)",
    shortLabel: "Witr",
    defaultRakats: 3,
    rakatOptions: [1, 3],
    description: "Odd concluding night prayer with Dua Qunoot",
  },
  fard: {
    label: "Daily Fard",
    shortLabel: "Fard",
    defaultRakats: 4,
    rakatOptions: [2, 3, 4],
    description: "Fajr (2), Maghrib (3), or Dhuhr/Asr/Isha (4)",
  },
  eid: {
    label: "Eid Salah",
    shortLabel: "Eid",
    defaultRakats: 2,
    rakatOptions: [2],
    description: "2 rakats with extra opening Takbeers & raised hands",
  },
  janazah: {
    label: "Janazah (Funeral)",
    shortLabel: "Janazah",
    defaultRakats: 1,
    rakatOptions: [1],
    description: "4 standing Takbeers with Al-Fatiha, Salawat & Dua (no Ruku or Sujud)",
  },
};

export const MADHHABS: Record<
  Madhhab,
  {
    label: string;
    handStyle: HandStyle;
    handNote: string;
    hasIstiraha: boolean;
    rafAlYadayn: boolean;
    qunootBeforeRuku: boolean;
    eidTakbeers: [number, number];
  }
> = {
  hanafi: {
    label: "Hanafi",
    handStyle: "folded",
    handNote: "Hands folded below navel (men) or on chest (women); quiet Ameen after Al-Fatiha",
    hasIstiraha: false,
    rafAlYadayn: false,
    qunootBeforeRuku: true,
    eidTakbeers: [3, 3],
  },
  shafii: {
    label: "Shafi'i",
    handStyle: "folded",
    handNote: "Hands folded above navel; Raf al-Yadayn before/after Ruku; brief sitting after 2nd sujud on odd rakats",
    hasIstiraha: true,
    rafAlYadayn: true,
    qunootBeforeRuku: false,
    eidTakbeers: [7, 5],
  },
  maliki: {
    label: "Maliki",
    handStyle: "sides",
    handNote: "Hands relaxed at sides (Sadl) or gently folded; Qunoot quietly before Ruku",
    hasIstiraha: false,
    rafAlYadayn: false,
    qunootBeforeRuku: true,
    eidTakbeers: [7, 5],
  },
  hanbali: {
    label: "Hanbali",
    handStyle: "folded",
    handNote: "Hands folded on chest or below navel; Raf al-Yadayn before/after Ruku; Qunoot after Ruku in Witr",
    hasIstiraha: false,
    rafAlYadayn: true,
    qunootBeforeRuku: false,
    eidTakbeers: [7, 5],
  },
  jafari: {
    label: "Ja'fari",
    handStyle: "sides",
    handNote: "Hands relaxed at sides during Qiyam; Dua Qunoot with palms raised before Ruku in 2nd rakat; brief sit after 2nd sujud",
    hasIstiraha: true,
    rafAlYadayn: false,
    qunootBeforeRuku: true,
    eidTakbeers: [5, 4],
  },
};

function makeStep(posture: ExtendedPosture, overrides: Partial<PrayerStep> = {}): PrayerStep {
  return {
    posture,
    ...POSTURES[posture],
    ...overrides,
  };
}

export function buildPrayerSteps(
  prayerType: PrayerType,
  madhhab: Madhhab,
  rakat: number,
  totalRakats: number,
): PrayerStep[] {
  const m = MADHHABS[madhhab];

  if (prayerType === "janazah") {
    return [
      makeStep("takbeer", {
        badge: "Takbeer 1 of 4",
        label: "1st Takbeer · Al-Fatiha",
        arabic: "اللَّهُ أَكْبَرُ · بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ",
        dhikr: "Raise hands, say Allahu Akbar, then recite Surah Al-Fatiha silently",
        meaning: "Standing prayer — there is no bowing (Ruku) or prostration (Sujud) in Janazah.",
        cue: "Raise hands · Al-Fatiha",
      }),
      makeStep("takbeer", {
        badge: "Takbeer 2 of 4",
        label: "2nd Takbeer · Salawat",
        arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
        dhikr: "Say Allahu Akbar, then send blessings upon Prophet Muhammad (Salawat Ibrahimiyyah)",
        meaning: "O Allah, send peace and blessings upon Muhammad and the family of Muhammad.",
        cue: "Salawat upon the Prophet",
      }),
      makeStep("qunoot", {
        badge: "Takbeer 3 of 4",
        label: "3rd Takbeer · Dua for Deceased",
        arabic: "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا",
        dhikr: "Allahummaghfir li-hayyina wa mayyitina...",
        meaning: "O Allah, forgive our living and our dead, those present and those absent, and grant them mercy.",
        cue: "Sincere dua standing",
      }),
      makeStep("takbeer", {
        badge: "Takbeer 4 of 4",
        label: "4th Takbeer · Brief Dua",
        arabic: "اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تَفْتِنَّا بَعْدَهُ",
        dhikr: "Pause briefly with a final supplication before closing",
        meaning: "O Allah, do not deprive us of their reward and do not test us after them.",
        cue: "Final pause",
      }),
      makeStep("taslim", {
        badge: "Closing",
        label: "Taslim (Standing)",
        meaning: "Conclude the Janazah prayer while standing with peace to the right (and left).",
        cue: "Standing salam",
      }),
    ];
  }

  const steps: PrayerStep[] = [];

  // Opening Takbeer on Rakat 1
  if (rakat === 1) {
    steps.push(
      makeStep("takbeer", {
        badge: "Opening",
        label: "Takbeer al-Ihram",
        gestureNote: m.handNote,
      }),
    );
  }

  // Eid extra Takbeers
  if (prayerType === "eid") {
    const extraCount = rakat === 1 ? m.eidTakbeers[0] : m.eidTakbeers[1];
    steps.push(
      makeStep("takbeer", {
        badge: `Eid · ${extraCount} Extra Takbeers`,
        label: `Eid Extra Takbeers (${extraCount}×)`,
        arabic: "اللَّهُ أَكْبَرُ · سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ",
        dhikr: `Raise hands ${extraCount} times with the Imam (${m.label} school)`,
        meaning: `In Rakat ${rakat}, follow ${extraCount} extra takbeers raising your hands each time before recitation.`,
        cue: `${extraCount}× raise hands`,
      }),
    );
  }

  // Standing recitation (Qiyam)
  steps.push(
    makeStep("qiyam", {
      gestureNote: m.handNote,
      cue: m.handStyle === "sides" ? "Standing · Hands at sides" : "Standing · Hands folded",
    }),
  );

  // Qunoot BEFORE Ruku (Hanafi/Maliki Witr last rakat, or Ja'fari Rakat 2)
  const isWitrLast = prayerType === "witr" && rakat === totalRakats;
  const isJafariQunoot = madhhab === "jafari" && rakat === 2;
  if ((isWitrLast && m.qunootBeforeRuku) || isJafariQunoot) {
    if (madhhab === "hanafi" && isWitrLast) {
      steps.push(
        makeStep("takbeer", {
          badge: "Before Qunoot",
          label: "Takbeer for Qunoot",
          meaning: "Raise hands to ears and say Allahu Akbar before reciting Dua Qunoot.",
          cue: "Raise hands",
        }),
      );
    }
    steps.push(
      makeStep("qunoot", {
        badge: isJafariQunoot ? "Ja'fari Qunoot" : "Witr Qunoot",
      }),
    );
  }

  // Optional Raf al-Yadayn before Ruku for Shafi'i / Hanbali
  if (m.rafAlYadayn) {
    steps.push(
      makeStep("takbeer", {
        badge: `${m.label} Sunnah`,
        label: "Raf al-Yadayn",
        meaning: "Raise hands to shoulders as you say Allahu Akbar before bowing into Ruku.",
        cue: "Raise hands",
      }),
    );
  }

  // Ruku & I'tidal
  steps.push(makeStep("ruku"));
  steps.push(
    makeStep("itidal", {
      cue: m.rafAlYadayn ? "Rise · Raise hands" : "Rising upright",
    }),
  );

  // Qunoot AFTER Ruku (Shafi'i / Hanbali in Witr last rakat)
  if (isWitrLast && !m.qunootBeforeRuku) {
    steps.push(
      makeStep("qunoot", {
        badge: `${m.label} Witr Qunoot`,
      }),
    );
  }

  // First Sujud, Jalsa, Second Sujud
  steps.push(makeStep("sujud", { badge: "1st Sujud" }));
  steps.push(makeStep("jalsa"));
  steps.push(makeStep("sujud", { badge: "2nd Sujud" }));

  // Closing Tashahhud / Taslim vs. Jalsat al-Istiraha (sitting briefly after 2nd sujud before rising!)
  const isPairEnd = prayerType === "taraweeh" && rakat % 2 === 0;
  const isFinalRakat = rakat === totalRakats;
  const isMiddleTashahhud =
    (prayerType === "fard" || prayerType === "witr") && totalRakats >= 3 && rakat === 2;

  if (isPairEnd || isFinalRakat) {
    steps.push(makeStep("tashahhud", { badge: "Final Sitting" }));
    steps.push(makeStep("taslim"));
  } else if (isMiddleTashahhud) {
    steps.push(
      makeStep("tashahhud", {
        badge: "Middle Sitting",
        meaning: "Recite At-Tahiyyat seated after Rakat 2, then rise for Rakat 3.",
        cue: "Middle Tashahhud",
      }),
    );
  } else if (m.hasIstiraha) {
    // Brief sitting after 2nd sujud on odd rakats (Shafi'i & Ja'fari)
    steps.push(
      makeStep("istiraha", {
        badge: `${m.label} Sunnah`,
      }),
    );
  }

  return steps;
}

/** Legacy helper kept for Masjid Rooms basic sequence */
export function rakatSequence(rakat: number): PrayerPosture[] {
  const base: PrayerPosture[] = ["qiyam", "ruku", "itidal", "sujud", "jalsa", "sujud"];
  return rakat % 2 === 0 ? [...base, "tashahhud", "taslim"] : base;
}

export const TAG_STYLES: Record<string, string> = {
  gratitude: "text-primary border-primary/40",
  dua: "text-accent border-accent/40",
  takeaway: "text-[hsl(330_45%_70%)] border-[hsl(330_45%_70%/0.4)]",
  question: "text-[hsl(260_35%_75%)] border-[hsl(260_35%_75%/0.4)]",
};
