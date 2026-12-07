import { z } from 'zod';
import { idParams } from './common.validator.js';

const agencyFields = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(255),
  city: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().toLowerCase().email(),
});

export const idValidator = { params: idParams };
export const createValidator = { body: agencyFields };
export const replaceValidator = { params: idParams, body: agencyFields };
export const updateValidator = {
  params: idParams,
  body: agencyFields.partial().refine((o) => Object.keys(o).length > 0, 'Au moins un champ à modifier'),
};