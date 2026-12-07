import { z } from 'zod';
import { idParams } from './common.validator.js';

export const createReservationValidator = {
  body: z
    .object({
      vehicleId: z.number().int().positive(),
      startDate: z.coerce.date(),
      endDate: z.coerce.date(),
      customerId: z.number().int().positive().optional(), // ignoré pour un CLIENT (voir service)
    })
    .refine((d) => d.startDate < d.endDate, {
      message: 'La date de fin doit être postérieure à la date de début',
      path: ['endDate'],
    }),
};

export const listReservationsValidator = {
  query: z.object({
    customerId: z.coerce.number().int().positive().optional(),
    vehicleId: z.coerce.number().int().positive().optional(),
  }),
};

export const recentReservationsValidator = {
  query: z.object({ limit: z.coerce.number().int().min(1).max(50).default(5) }),
};

export const reservationIdValidator = { params: idParams };