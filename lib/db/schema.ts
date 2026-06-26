import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const presentationStatus = [
  "pending",
  "generating_outline",
  "outline_ready",
  "generating_slides",
  "creating_google_slides",
  "completed",
  "failed",
] as const;

export type PresentationStatus = (typeof presentationStatus)[number];

export const presentations = sqliteTable("presentations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  description: text("description"),
  audience: text("audience"),
  slideCount: integer("slide_count").notNull().default(6),
  presentationStyleId: text("presentation_style_id")
    .notNull()
    .default("linkedin-carousel"),
  status: text("status", { enum: presentationStatus }).notNull().default("pending"),
  outline: text("outline"),
  slides: text("slides"),
  googleSlidesId: text("google_slides_id"),
  googleSlidesUrl: text("google_slides_url"),
  errorMessage: text("error_message"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const googleTokens = sqliteTable("google_tokens", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  expiryDate: integer("expiry_date"),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
