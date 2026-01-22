import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date, numeric } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// === PATIENTS & CLINICIANS ===

export const patients = pgTable("patients", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  nhsNumber: text("nhs_number").unique().notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  gender: text("gender").notNull(), // 'male', 'female', 'other'
  address: text("address"),
  medicalHistory: jsonb("medical_history").$type<string[]>(), // Array of conditions
});

export const clinicians = pgTable("clinicians", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  role: text("role").notNull(), // 'Consultant', 'Nurse', 'GP'
  specialty: text("specialty"),
});

// === VIRTUAL WARD MANAGEMENT ===

export const virtualWards = pgTable("virtual_wards", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type").notNull(), // 'Respiratory', 'Cardiac', 'Frailty'
});

export const admissions = pgTable("admissions", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  wardId: integer("ward_id").notNull().references(() => virtualWards.id),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"),
  status: text("status").notNull().default("active"), // 'active', 'discharged'
  riskScore: text("risk_score").default("low"), // 'low', 'medium', 'high'
});

// === CLINICAL DATA ===

export const vitals = pgTable("vitals", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  type: text("type").notNull(), // 'heart_rate', 'bp_systolic', 'bp_diastolic', 'spo2', 'temp', 'resp_rate'
  value: numeric("value").notNull(),
  unit: text("unit").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  severity: text("severity").notNull(), // 'normal', 'amber', 'red'
  acknowledged: boolean("acknowledged").default(false),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  type: text("type").notNull(), // 'red', 'amber'
  message: text("message").notNull(),
  isResolved: boolean("is_resolved").default(false),
  resolvedBy: integer("resolved_by").references(() => clinicians.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  description: text("description").notNull(),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  assignedTo: integer("assigned_to").references(() => clinicians.id),
  status: text("status").notNull().default("pending"), // 'pending', 'completed'
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
});

// === RELATIONS ===

export const patientsRelations = relations(patients, ({ one, many }) => ({
  user: one(users, { fields: [patients.userId], references: [users.id] }),
  admissions: many(admissions),
  vitals: many(vitals),
  alerts: many(alerts),
  tasks: many(tasks),
}));

export const cliniciansRelations = relations(clinicians, ({ one, many }) => ({
  user: one(users, { fields: [clinicians.userId], references: [users.id] }),
  tasks: many(tasks),
}));

export const admissionsRelations = relations(admissions, ({ one }) => ({
  patient: one(patients, { fields: [admissions.patientId], references: [patients.id] }),
  ward: one(virtualWards, { fields: [admissions.wardId], references: [virtualWards.id] }),
}));

export const vitalsRelations = relations(vitals, ({ one }) => ({
  patient: one(patients, { fields: [vitals.patientId], references: [patients.id] }),
}));

export const alertsRelations = relations(alerts, ({ one }) => ({
  patient: one(patients, { fields: [alerts.patientId], references: [patients.id] }),
  resolver: one(clinicians, { fields: [alerts.resolvedBy], references: [clinicians.id] }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  patient: one(patients, { fields: [tasks.patientId], references: [patients.id] }),
  clinician: one(clinicians, { fields: [tasks.assignedTo], references: [clinicians.id] }),
}));

// === ZOD SCHEMAS ===

export const insertPatientSchema = createInsertSchema(patients).omit({ id: true });
export const insertClinicianSchema = createInsertSchema(clinicians).omit({ id: true });
export const insertAdmissionSchema = createInsertSchema(admissions).omit({ id: true, startDate: true, status: true });
export const insertVitalSchema = createInsertSchema(vitals).omit({ id: true, timestamp: true, acknowledged: true });
export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true, createdAt: true, isResolved: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, completedAt: true });

// === TYPES ===

export type Patient = typeof patients.$inferSelect;
export type Clinician = typeof clinicians.$inferSelect;
export type Admission = typeof admissions.$inferSelect;
export type Vital = typeof vitals.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type Task = typeof tasks.$inferSelect;

export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type InsertClinician = z.infer<typeof insertClinicianSchema>;
export type InsertAdmission = z.infer<typeof insertAdmissionSchema>;
export type InsertVital = z.infer<typeof insertVitalSchema>;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
