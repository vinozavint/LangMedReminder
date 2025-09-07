import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  quantity: integer("quantity").notNull().default(1),
  frequency: text("frequency").notNull(), // "once_daily", "twice_daily", "three_times_daily", "as_needed"
  reminderTimes: json("reminder_times").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const doseLogs = pgTable("dose_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationId: varchar("medication_id").notNull().references(() => medications.id),
  takenAt: timestamp("taken_at").notNull().default(sql`now()`),
  scheduledTime: text("scheduled_time"), // "08:00", "14:00", etc.
  wasOnTime: boolean("was_on_time").notNull().default(true),
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  createdAt: true,
});

export const insertDoseLogSchema = createInsertSchema(doseLogs).omit({
  id: true,
  takenAt: true,
});

export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Medication = typeof medications.$inferSelect;
export type InsertDoseLog = z.infer<typeof insertDoseLogSchema>;
export type DoseLog = typeof doseLogs.$inferSelect;
