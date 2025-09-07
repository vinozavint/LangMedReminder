import { type Medication, type InsertMedication, type DoseLog, type InsertDoseLog } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Medications
  getMedications(): Promise<Medication[]>;
  getMedication(id: string): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication | undefined>;
  deleteMedication(id: string): Promise<boolean>;
  
  // Dose Logs
  getDoseLogs(medicationId?: string): Promise<DoseLog[]>;
  createDoseLog(doseLog: InsertDoseLog): Promise<DoseLog>;
  getDoseLogsForDate(date: string): Promise<DoseLog[]>;
  getDoseLogsForDateRange(startDate: string, endDate: string): Promise<DoseLog[]>;
}

export class MemStorage implements IStorage {
  private medications: Map<string, Medication>;
  private doseLogs: Map<string, DoseLog>;

  constructor() {
    this.medications = new Map();
    this.doseLogs = new Map();
  }

  async getMedications(): Promise<Medication[]> {
    return Array.from(this.medications.values()).filter(med => med.isActive);
  }

  async getMedication(id: string): Promise<Medication | undefined> {
    return this.medications.get(id);
  }

  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    const medication: Medication = {
      ...insertMedication,
      id,
      createdAt: new Date(),
    };
    this.medications.set(id, medication);
    return medication;
  }

  async updateMedication(id: string, updates: Partial<InsertMedication>): Promise<Medication | undefined> {
    const existing = this.medications.get(id);
    if (!existing) return undefined;
    
    const updated: Medication = { ...existing, ...updates };
    this.medications.set(id, updated);
    return updated;
  }

  async deleteMedication(id: string): Promise<boolean> {
    const existing = this.medications.get(id);
    if (!existing) return false;
    
    // Soft delete
    const updated: Medication = { ...existing, isActive: false };
    this.medications.set(id, updated);
    return true;
  }

  async getDoseLogs(medicationId?: string): Promise<DoseLog[]> {
    const logs = Array.from(this.doseLogs.values());
    if (medicationId) {
      return logs.filter(log => log.medicationId === medicationId);
    }
    return logs;
  }

  async createDoseLog(insertDoseLog: InsertDoseLog): Promise<DoseLog> {
    const id = randomUUID();
    const doseLog: DoseLog = {
      ...insertDoseLog,
      id,
      takenAt: new Date(),
    };
    this.doseLogs.set(id, doseLog);
    return doseLog;
  }

  async getDoseLogsForDate(date: string): Promise<DoseLog[]> {
    const targetDate = new Date(date);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    return Array.from(this.doseLogs.values()).filter(log => {
      const logDate = new Date(log.takenAt);
      return logDate >= targetDate && logDate < nextDay;
    });
  }

  async getDoseLogsForDateRange(startDate: string, endDate: string): Promise<DoseLog[]> {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return Array.from(this.doseLogs.values()).filter(log => {
      const logDate = new Date(log.takenAt);
      return logDate >= start && logDate <= end;
    });
  }
}

export const storage = new MemStorage();
