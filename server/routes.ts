import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "./db";
import { 
  patients, clinicians, admissions, vitals, alerts, tasks, virtualWards, users,
  insertPatientSchema, insertClinicianSchema, insertAdmissionSchema, insertVitalSchema, insertAlertSchema, insertTaskSchema
} from "@shared/schema";
import { api } from "@shared/routes";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Patients ===
  app.get(api.patients.list.path, async (req, res) => {
    const allPatients = await db.select().from(patients);
    res.json(allPatients);
  });

  app.get(api.patients.get.path, async (req, res) => {
    const [patient] = await db.select().from(patients).where(eq(patients.id, Number(req.params.id)));
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json(patient);
  });

  app.post(api.patients.create.path, async (req, res) => {
    try {
      const input = api.patients.create.input.parse(req.body);
      const [patient] = await db.insert(patients).values(input).returning();
      res.status(201).json(patient);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Admissions ===
  app.get(api.admissions.list.path, async (req, res) => {
    const allAdmissions = await db.query.admissions.findMany({
      with: {
        patient: true,
      }
    });
    res.json(allAdmissions);
  });

  app.post(api.admissions.create.path, async (req, res) => {
    try {
      const input = api.admissions.create.input.parse(req.body);
      const [admission] = await db.insert(admissions).values(input).returning();
      res.status(201).json(admission);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Vitals ===
  app.get(api.vitals.list.path, async (req, res) => {
    const patientVitals = await db.select().from(vitals)
      .where(eq(vitals.patientId, Number(req.params.patientId)))
      .orderBy(desc(vitals.timestamp));
    res.json(patientVitals);
  });

  app.post(api.vitals.create.path, async (req, res) => {
    try {
      // Coerce patientId to number if needed (though zod schema usually handles types, simple coercion helps)
      const input = api.vitals.create.input.parse(req.body);
      
      // Auto-calculate severity logic (mocked for now, but good to have)
      let severity = "normal";
      const val = Number(input.value);
      if (input.type === 'spo2' && val < 92) severity = "red";
      else if (input.type === 'spo2' && val < 95) severity = "amber";
      else if (input.type === 'heart_rate' && (val > 110 || val < 50)) severity = "red";
      else if (input.type === 'heart_rate' && (val > 100 || val < 60)) severity = "amber";

      const [vital] = await db.insert(vitals).values({
        ...input,
        severity
      }).returning();

      // Trigger alert if severity is red or amber
      if (severity !== 'normal') {
        await db.insert(alerts).values({
          patientId: input.patientId,
          type: severity,
          message: `Abnormal ${input.type}: ${input.value} ${input.unit}`,
          isResolved: false
        });
      }

      res.status(201).json(vital);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Alerts ===
  app.get(api.alerts.list.path, async (req, res) => {
    const allAlerts = await db.query.alerts.findMany({
      where: eq(alerts.isResolved, false),
      with: {
        patient: true
      },
      orderBy: desc(alerts.createdAt)
    });
    res.json(allAlerts);
  });

  app.patch(api.alerts.resolve.path, async (req, res) => {
    const [alert] = await db.update(alerts)
      .set({ isResolved: true })
      .where(eq(alerts.id, Number(req.params.id)))
      .returning();
    
    if (!alert) return res.status(404).json({ message: "Alert not found" });
    res.json(alert);
  });

  // === Tasks ===
  app.get(api.tasks.list.path, async (req, res) => {
    const allTasks = await db.query.tasks.findMany({
      with: {
        patient: true
      },
      orderBy: desc(tasks.dueDate)
    });
    res.json(allTasks);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const input = api.tasks.create.input.parse(req.body);
      const [task] = await db.insert(tasks).values(input).returning();
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.tasks.complete.path, async (req, res) => {
    const [task] = await db.update(tasks)
      .set({ status: 'completed', completedAt: new Date() })
      .where(eq(tasks.id, Number(req.params.id)))
      .returning();
    
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  });

  // Initial Seed
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingPatients = await db.select().from(patients);
  if (existingPatients.length > 0) return;

  console.log("Seeding database...");

  // Create Users (mocked via direct insert into auth tables)
  const [user1] = await db.insert(users).values({
    id: "mock-user-1",
    email: "patient1@example.com",
    firstName: "John",
    lastName: "Doe",
    profileImageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=John"
  }).onConflictDoNothing().returning();

  const [user2] = await db.insert(users).values({
    id: "mock-user-2",
    email: "patient2@example.com",
    firstName: "Jane",
    lastName: "Smith",
    profileImageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane"
  }).onConflictDoNothing().returning();
  
  // Wards
  const [ward] = await db.insert(virtualWards).values({
    name: "Respiratory Virtual Ward",
    description: "For COPD and Asthma patients",
    type: "Respiratory"
  }).returning();

  // Patients
  const [p1] = await db.insert(patients).values({
    userId: "mock-user-1",
    nhsNumber: "1234567890",
    dateOfBirth: "1950-01-01",
    gender: "Male",
    address: "123 High St, London",
    medicalHistory: ["COPD", "Hypertension"]
  }).returning();

  const [p2] = await db.insert(patients).values({
    userId: "mock-user-2",
    nhsNumber: "0987654321",
    dateOfBirth: "1965-05-15",
    gender: "Female",
    address: "456 Low St, Manchester",
    medicalHistory: ["Asthma"]
  }).returning();

  // Admissions
  await db.insert(admissions).values({
    patientId: p1.id,
    wardId: ward.id,
    status: "active",
    riskScore: "high"
  });

  await db.insert(admissions).values({
    patientId: p2.id,
    wardId: ward.id,
    status: "active",
    riskScore: "low"
  });

  // Vitals
  await db.insert(vitals).values([
    {
      patientId: p1.id,
      type: "spo2",
      value: "91",
      unit: "%",
      severity: "red",
      timestamp: new Date(Date.now() - 1000 * 60 * 60) // 1 hour ago
    },
    {
      patientId: p1.id,
      type: "heart_rate",
      value: "95",
      unit: "bpm",
      severity: "normal",
      timestamp: new Date(Date.now() - 1000 * 60 * 60)
    }
  ]);

  // Alerts
  await db.insert(alerts).values({
    patientId: p1.id,
    type: "red",
    message: "Low SpO2: 91%",
    isResolved: false
  });

  // Tasks
  await db.insert(tasks).values({
    description: "Review morning vitals",
    patientId: p1.id,
    status: "pending",
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24) // Tomorrow
  });

  console.log("Database seeded!");
}
