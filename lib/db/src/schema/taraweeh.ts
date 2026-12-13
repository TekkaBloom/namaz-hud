import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const masjidRoomsTable = pgTable("masjid_rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  masjidLocation: text("masjid_location").notNull(),
  country: text("country").notNull().default("United Kingdom"),
  imamName: text("imam_name").notNull().default("Lead Reciter"),
  officialDonationUrl: text("official_donation_url"),
  charityAuthority: text("charity_authority"),
  charityRegistrationNumber: text("charity_registration_number"),
  officialRegistryUrl: text("official_registry_url"),
  audioSharingEnabled: boolean("audio_sharing_enabled").notNull().default(true),
  chapterId: integer("chapter_id").notNull().default(1),
  verseNumber: integer("verse_number").notNull().default(1),
  verseKey: text("verse_key").notNull().default("1:1"),
  rakat: integer("rakat").notNull().default(1),
  totalRakats: integer("total_rakats").notNull().default(8),
  posture: text("posture").notNull().default("qiyam"),
  activeListeners: integer("active_listeners").notNull().default(12),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const reflectionsTable = pgTable("reflections", {
  id: serial("id").primaryKey(),
  roomCode: text("room_code").notNull(),
  authorName: text("author_name").notNull(),
  verseKey: text("verse_key").notNull(),
  body: text("body").notNull(),
  tag: text("tag").notNull().default("takeaway"),
  ameenCount: integer("ameen_count").notNull().default(1),
  flagged: boolean("flagged").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookmarksTable = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  verseKey: text("verse_key").notNull(),
  chapterName: text("chapter_name").notNull(),
  textUthmani: text("text_uthmani").notNull(),
  translation: text("translation").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMasjidRoomSchema = createInsertSchema(masjidRoomsTable).omit({
  id: true,
  updatedAt: true,
});
export const insertReflectionSchema = createInsertSchema(reflectionsTable).omit({
  id: true,
  createdAt: true,
});
export const insertBookmarkSchema = createInsertSchema(bookmarksTable).omit({
  id: true,
  createdAt: true,
});

export type MasjidRoomRow = typeof masjidRoomsTable.$inferSelect;
export type ReflectionRow = typeof reflectionsTable.$inferSelect;
export type BookmarkRow = typeof bookmarksTable.$inferSelect;
export type InsertMasjidRoom = z.infer<typeof insertMasjidRoomSchema>;
export type InsertReflection = z.infer<typeof insertReflectionSchema>;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
