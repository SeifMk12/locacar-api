import { z } from 'zod';
import { idParams } from './common.validator.js';

// Le champ userId n'est pas modifiable : Zod retire les champs inconnus (anti mass-assignment)
const customerFields = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().min(6).max(30),
  licenseNumber: z.string().trim().min(5).max(50),
});

export const idValidator = { params: idParams };

export const createValidator = {
  body: customerFields.extend({ userId: z.number().int().positive() }),
};

export const replaceValidator = { params: idParams, body: customerFields };

export const updateValidator = {
  params: idParams,
  body: customerFields.partial().refine((o) => Object.keys(o).length > 0, 'Au moins un champ à modifier'),
};