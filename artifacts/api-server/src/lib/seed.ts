import { db, masjidRoomsTable, reflectionsTable, bookmarksTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";
import { logger } from "./logger";

export async function ensureSeedData(): Promise<void> {
  try {
    const [{ value: roomCount }] = await db.select({ value: count() }).from(masjidRoomsTable);
    if (roomCount === 0) {
      await db.insert(masjidRoomsTable).values([
        {
          code: "NOOR23",
          name: "East London Masjid — Night 23 Taraweeh",
          masjidLocation: "Whitechapel, London",
          country: "United Kingdom",
          imamName: "Qari Yusuf Al-Mansoor",
          officialDonationUrl: "https://www.eastlondonmosque.org.uk/donate",
          charityAuthority: "Charity Commission for England & Wales",
          charityRegistrationNumber: "1122613",
          officialRegistryUrl:
            "https://register-of-charities.charitycommission.gov.uk/charity-search/-/charity-details/1122613",
          audioSharingEnabled: true,
          chapterId: 67,
          verseNumber: 2,
          verseKey: "67:2",
          rakat: 4,
          totalRakats: 20,
          posture: "qiyam",
          activeListeners: 64,
        },
        {
          code: "QADR27",
          name: "Global Revert & New Muslim Taraweeh",
          masjidLocation: "Online Worldwide Circle",
          country: "International",
          imamName: "Imam Tariq Hasan",
          officialDonationUrl: null,
          charityAuthority: null,
          charityRegistrationNumber: null,
          officialRegistryUrl: null,
          audioSharingEnabled: true,
          chapterId: 1,
          verseNumber: 5,
          verseKey: "1:5",
          rakat: 2,
          totalRakats: 8,
          posture: "qiyam",
          activeListeners: 41,
        },
        {
          code: "FAJR08",
          name: "Birmingham Central Mosque — Youth Taraweeh",
          masjidLocation: "Birmingham",
          country: "United Kingdom",
          imamName: "Hafiz Ibrahim Kareem",
          officialDonationUrl: "https://centralmosque.org.uk/donate/",
          charityAuthority: "Charity Commission for England & Wales",
          charityRegistrationNumber: "259545",
          officialRegistryUrl:
            "https://register-of-charities.charitycommission.gov.uk/charity-search/-/charity-details/259545",
          audioSharingEnabled: true,
          chapterId: 97,
          verseNumber: 1,
          verseKey: "97:1",
          rakat: 7,
          totalRakats: 8,
          posture: "qiyam",
          activeListeners: 29,
        },
        {
          code: "KL2026",
          name: "Masjid Negara — International Taraweeh",
          masjidLocation: "Kuala Lumpur",
          country: "Malaysia",
          imamName: "Ustaz Ahmad Faris",
          officialDonationUrl: "https://www.masjidnegara.gov.my",
          charityAuthority: "JAKIM (Dept. of Islamic Development Malaysia)",
          charityRegistrationNumber: "JAKIM-MN",
          officialRegistryUrl: "https://www.islam.gov.my",
          audioSharingEnabled: true,
          chapterId: 55,
          verseNumber: 1,
          verseKey: "55:1",
          rakat: 6,
          totalRakats: 20,
          posture: "qiyam",
          activeListeners: 53,
        },
      ]);
      logger.info("Seeded initial Masjid Live Rooms");
    } else {
      // Backfill official registration & donation details on existing dev DBs
      await db
        .update(masjidRoomsTable)
        .set({
          country: "United Kingdom",
          officialDonationUrl: "https://www.eastlondonmosque.org.uk/donate",
          charityAuthority: "Charity Commission for England & Wales",
          charityRegistrationNumber: "1122613",
          officialRegistryUrl:
            "https://register-of-charities.charitycommission.gov.uk/charity-search/-/charity-details/1122613",
          audioSharingEnabled: true,
        })
        .where(eq(masjidRoomsTable.code, "NOOR23"));
      await db
        .update(masjidRoomsTable)
        .set({
          country: "International",
          officialDonationUrl: null,
          charityAuthority: null,
          charityRegistrationNumber: null,
          officialRegistryUrl: null,
          audioSharingEnabled: true,
        })
        .where(eq(masjidRoomsTable.code, "QADR27"));
      await db
        .update(masjidRoomsTable)
        .set({
          name: "Birmingham Central Mosque — Youth Taraweeh",
          masjidLocation: "Birmingham",
          country: "United Kingdom",
          officialDonationUrl: "https://centralmosque.org.uk/donate/",
          charityAuthority: "Charity Commission for England & Wales",
          charityRegistrationNumber: "259545",
          officialRegistryUrl:
            "https://register-of-charities.charitycommission.gov.uk/charity-search/-/charity-details/259545",
          audioSharingEnabled: true,
        })
        .where(eq(masjidRoomsTable.code, "FAJR08"));
      const existingIntl = await db
        .select()
        .from(masjidRoomsTable)
        .where(eq(masjidRoomsTable.code, "KL2026"));
      if (existingIntl.length === 0) {
        await db.insert(masjidRoomsTable).values({
          code: "KL2026",
          name: "Masjid Negara — International Taraweeh",
          masjidLocation: "Kuala Lumpur",
          country: "Malaysia",
          imamName: "Ustaz Ahmad Faris",
          officialDonationUrl: "https://www.masjidnegara.gov.my",
          charityAuthority: "JAKIM (Dept. of Islamic Development Malaysia)",
          charityRegistrationNumber: "JAKIM-MN",
          officialRegistryUrl: "https://www.islam.gov.my",
          audioSharingEnabled: true,
          chapterId: 55,
          verseNumber: 1,
          verseKey: "55:1",
          rakat: 6,
          totalRakats: 20,
          posture: "qiyam",
          activeListeners: 53,
        });
      } else {
        await db
          .update(masjidRoomsTable)
          .set({
            officialDonationUrl: "https://www.masjidnegara.gov.my",
            charityAuthority: "JAKIM (Dept. of Islamic Development Malaysia)",
            charityRegistrationNumber: "JAKIM-MN",
            officialRegistryUrl: "https://www.islam.gov.my",
            audioSharingEnabled: true,
          })
          .where(eq(masjidRoomsTable.code, "KL2026"));
      }
    }

    const [{ value: reflCount }] = await db.select({ value: count() }).from(reflectionsTable);
    if (reflCount === 0) {
      await db.insert(reflectionsTable).values([
        {
          roomCode: "NOOR23",
          authorName: "Amina K.",
          verseKey: "67:2",
          body: "Hearing 'which of you is best in deed' — not most in quantity, but best in sincerity — hit completely differently tonight when I could read it live.",
          tag: "takeaway",
          ameenCount: 19,
        },
        {
          roomCode: "NOOR23",
          authorName: "Bilal R.",
          verseKey: "67:3",
          body: "Ya Allah, grant us eyes that notice the perfection of Your creation even in our busiest weeks.",
          tag: "dua",
          ameenCount: 14,
        },
        {
          roomCode: "QADR27",
          authorName: "Hannah M.",
          verseKey: "1:5",
          body: "My first Ramadan praying Taraweeh in congregation! The gentle posture cues and live translation kept me calm and present through all 8 rakats.",
          tag: "gratitude",
          ameenCount: 27,
        },
        {
          roomCode: "FAJR08",
          authorName: "Zayd S.",
          verseKey: "97:5",
          body: "Peace it is until the emergence of dawn. SubhanAllah, such a comforting verse to end the night on.",
          tag: "takeaway",
          ameenCount: 11,
        },
      ]);
      logger.info("Seeded initial community reflections");
    }

    const [{ value: bmCount }] = await db.select({ value: count() }).from(bookmarksTable);
    if (bmCount === 0) {
      await db.insert(bookmarksTable).values([
        {
          verseKey: "1:5",
          chapterName: "Al-Fatihah",
          textUthmani: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
          translation: "You alone we worship and You alone we ask for help.",
          note: "Anchor verse whenever my mind wanders in Qiyam.",
        },
        {
          verseKey: "67:2",
          chapterName: "Al-Mulk",
          textUthmani: "ٱلَّذِى خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًۭا ۚ وَهُوَ ٱلْعَزِيزُ ٱلْغَفُورُ",
          translation: "He is the One Who created death and life in order to test which of you is best in deeds. And He is the Almighty, All-Forgiving.",
          note: "Heard in Rakat 4 — focus on excellence, not just volume.",
        },
        {
          verseKey: "97:3",
          chapterName: "Al-Qadr",
          textUthmani: "لَيْلَةُ ٱلْقَدْرِ خَيْرٌۭ مِّنْ أَلْفِ شَهْرٍۢ",
          translation: "The Night of Glory is better than a thousand months.",
          note: "Reminder to make sincere dua in the odd nights.",
        },
      ]);
      logger.info("Seeded initial Taraweeh bookmarks");
    }
  } catch (err) {
    logger.error({ err }, "Error seeding initial data");
  }
}
