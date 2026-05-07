import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);
export const statusEnum = pgEnum("status", [
  "unresolved",
  "resolved",
  "reviewing",
]);

export const confusionsTable = pgTable("confusions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  topic: text("topic"),
  description: text("description"),
  difficulty: difficultyEnum("difficulty").notNull().default("medium"),
  status: statusEnum("status").notNull().default("unresolved"),
  notes: text("notes"),
  tags: text("tags").array().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertConfusionSchema = createInsertSchema(confusionsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertConfusion = z.infer<typeof insertConfusionSchema>;
export type Confusion = typeof confusionsTable.$inferSelect;
