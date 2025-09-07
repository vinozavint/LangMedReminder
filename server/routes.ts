import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMedicationSchema, insertDoseLogSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Medications routes
  app.get("/api/medications", async (req, res) => {
    try {
      const medications = await storage.getMedications();
      res.json(medications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.get("/api/medications/:id", async (req, res) => {
    try {
      const medication = await storage.getMedication(req.params.id);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medication" });
    }
  });

  app.post("/api/medications", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(validatedData);
      res.status(201).json(medication);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create medication" });
      }
    }
  });

  app.put("/api/medications/:id", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.partial().parse(req.body);
      const medication = await storage.updateMedication(req.params.id, validatedData);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to update medication" });
      }
    }
  });

  app.delete("/api/medications/:id", async (req, res) => {
    try {
      const success = await storage.deleteMedication(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete medication" });
    }
  });

  // Dose logs routes
  app.get("/api/dose-logs", async (req, res) => {
    try {
      const { medicationId, date, startDate, endDate } = req.query;
      
      let doseLogs;
      if (date) {
        doseLogs = await storage.getDoseLogsForDate(date as string);
      } else if (startDate && endDate) {
        doseLogs = await storage.getDoseLogsForDateRange(startDate as string, endDate as string);
      } else {
        doseLogs = await storage.getDoseLogs(medicationId as string);
      }
      
      res.json(doseLogs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dose logs" });
    }
  });

  app.post("/api/dose-logs", async (req, res) => {
    try {
      const validatedData = insertDoseLogSchema.parse(req.body);
      const doseLog = await storage.createDoseLog(validatedData);
      res.status(201).json(doseLog);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create dose log" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
