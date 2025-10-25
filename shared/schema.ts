import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Routine Items table
export const routineItems = pgTable("routine_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, etc.
  startTime: text("start_time").notNull(), // HH:MM format
  endTime: text("end_time").notNull(), // HH:MM format
  type: text("type").notNull(), // 'task' or 'medication'
  
  // Task fields
  taskName: text("task_name"),
  duration: integer("duration"), // in minutes
  priority: text("priority"), // 'high', 'medium', 'low'
  
  // Medication fields
  medicineName: text("medicine_name"),
  dosage: text("dosage"),
  frequency: text("frequency"),
  instructions: text("instructions"),
  
  // Common fields
  why: text("why").notNull(), // Context/motivation field
  alarmEnabled: integer("alarm_enabled").notNull().default(1), // 1 = true, 0 = false
});

export const insertRoutineItemSchema = createInsertSchema(routineItems, {
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  type: z.enum(['task', 'medication']),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  duration: z.number().positive().optional(),
  alarmEnabled: z.number().min(0).max(1).optional(),
}).omit({ id: true });

export type InsertRoutineItem = z.infer<typeof insertRoutineItemSchema>;
export type RoutineItem = typeof routineItems.$inferSelect;

// Day of week enum for convenience
export const DayOfWeek = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
} as const;

export const DayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const DayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
