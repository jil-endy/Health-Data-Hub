import { z } from 'zod';
import { 
  insertPatientSchema, 
  insertClinicianSchema, 
  insertAdmissionSchema, 
  insertVitalSchema, 
  insertTaskSchema,
  patients,
  clinicians,
  admissions,
  vitals,
  alerts,
  tasks
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  patients: {
    list: {
      method: 'GET' as const,
      path: '/api/patients',
      responses: {
        200: z.array(z.custom<typeof patients.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/patients/:id',
      responses: {
        200: z.custom<typeof patients.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/patients',
      input: insertPatientSchema,
      responses: {
        201: z.custom<typeof patients.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  admissions: {
    list: {
      method: 'GET' as const,
      path: '/api/admissions',
      responses: {
        200: z.array(z.custom<typeof admissions.$inferSelect & { patient: typeof patients.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/admissions',
      input: insertAdmissionSchema,
      responses: {
        201: z.custom<typeof admissions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  vitals: {
    list: {
      method: 'GET' as const,
      path: '/api/patients/:patientId/vitals',
      responses: {
        200: z.array(z.custom<typeof vitals.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/vitals',
      input: insertVitalSchema,
      responses: {
        201: z.custom<typeof vitals.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  alerts: {
    list: {
      method: 'GET' as const,
      path: '/api/alerts',
      responses: {
        200: z.array(z.custom<typeof alerts.$inferSelect & { patient: typeof patients.$inferSelect }>()),
      },
    },
    resolve: {
      method: 'PATCH' as const,
      path: '/api/alerts/:id/resolve',
      responses: {
        200: z.custom<typeof alerts.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  tasks: {
    list: {
      method: 'GET' as const,
      path: '/api/tasks',
      responses: {
        200: z.array(z.custom<typeof tasks.$inferSelect & { patient: typeof patients.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/tasks',
      input: insertTaskSchema,
      responses: {
        201: z.custom<typeof tasks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    complete: {
      method: 'PATCH' as const,
      path: '/api/tasks/:id/complete',
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
