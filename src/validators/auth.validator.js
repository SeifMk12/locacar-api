import { z } from 'zod';

const password = z.string().min(8, 'Au moins 8 caractères').max(72);

// Pas de champ "role" : Zod retire les champs inconnus, donc le rôle ne peut pas être imposé par le client
export const registerValidator = {
  body: z.object({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    email: z.string().trim().toLowerCase().email(),
    password,
    phone: z.string().trim().min(6).max(30),
    licenseNumber: z.string().trim().min(5).max(50),
  }),
};

export const loginValidator = {
  body: z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1),
  }),
};