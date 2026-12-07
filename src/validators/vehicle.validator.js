import { z } from 'zod';
import { idParams } from './common.validator.js';

const CATEGORIES = ['ECONOMY', 'COMPACT', 'SUV', 'LUXURY'];

const vehicleBody = z.object({
  brand: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(80),
  registration: z.string().trim().toUpperCase().min(4).max(20),
  category: z.enum(CATEGORIES),
  dailyPrice: z.number().positive('Le prix journalier doit être strictement positif'),
  year: z.number().int().min(1950).max(new Date().getFullYear() + 1),
  available: z.boolean().optional(),
  agencyId: z.number().int().positive(),
});

const listQuery = z.object({
  brand: z.string().trim().optional(),
  category: z.enum(CATEGORIES).optional(),
  maxPrice: z.coerce.number().positive().optional(),
  available: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.enum(['dailyPrice', 'brand', 'year', 'createdAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const listVehiclesValidator = { query: listQuery };
export const getVehicleValidator = { params: idParams };
export const createVehicleValidator = { body: vehicleBody };
export const replaceVehicleValidator = { params: idParams, body: vehicleBody };
export const updateVehicleValidator = {
  params: idParams,
  body: vehicleBody.partial().refine((o) => Object.keys(o).length > 0, 'Au moins un champ à modifier'),
};