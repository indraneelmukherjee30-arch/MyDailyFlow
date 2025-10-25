import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRoutineItemSchema } from "@shared/schema";
import { z } from "zod";

const applyToAllSchema = z.object({
  sourceDayOfWeek: z.number().min(0).max(6),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all routine items for all days
  app.get("/api/routines/all", async (req, res) => {
    try {
      const routines = await storage.getAllRoutineItems();
      res.json(routines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch routines" });
    }
  });

  // Get routine items for a specific day
  app.get("/api/routines/:dayOfWeek", async (req, res) => {
    try {
      const dayOfWeek = parseInt(req.params.dayOfWeek);
      if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
        return res.status(400).json({ error: "Invalid day of week" });
      }
      const routines = await storage.getRoutineItems(dayOfWeek);
      res.json(routines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch routines" });
    }
  });

  // Create a new routine item
  app.post("/api/routines", async (req, res) => {
    try {
      const validated = insertRoutineItemSchema.parse(req.body);
      const routine = await storage.createRoutineItem(validated);
      res.status(201).json(routine);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create routine" });
    }
  });

  // Update a routine item
  app.patch("/api/routines/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await storage.getRoutineItem(id);
      if (!existing) {
        return res.status(404).json({ error: "Routine not found" });
      }
      
      const validated = insertRoutineItemSchema.partial().parse(req.body);
      const updated = await storage.updateRoutineItem(id, validated);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update routine" });
    }
  });

  // Delete a routine item
  app.delete("/api/routines/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existing = await storage.getRoutineItem(id);
      if (!existing) {
        return res.status(404).json({ error: "Routine not found" });
      }
      
      await storage.deleteRoutineItem(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete routine" });
    }
  });

  // Apply one day's routines to all other days
  app.post("/api/routines/apply-to-all", async (req, res) => {
    try {
      const { sourceDayOfWeek } = applyToAllSchema.parse(req.body);

      // Delete all routines for all days except the source day
      for (let day = 0; day <= 6; day++) {
        if (day !== sourceDayOfWeek) {
          await storage.deleteRoutineItemsByDay(day);
        }
      }

      // Copy source day routines to all other days
      for (let day = 0; day <= 6; day++) {
        if (day !== sourceDayOfWeek) {
          await storage.copyDayRoutines(sourceDayOfWeek, day);
        }
      }

      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to apply routines to all days" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
