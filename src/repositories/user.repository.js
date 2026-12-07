import { prisma } from '../database/prisma.js';

export const publicUserSelect = {
  id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true,
};

export const userRepository = {
  findByEmail: (email) => prisma.user.findUnique({ where: { email } }),
  findPublicById: (id) => prisma.user.findUnique({ where: { id }, select: publicUserSelect }),
  // Création imbriquée : User + Customer dans une seule requête atomique
  createWithCustomer: ({ user, customer }) =>
    prisma.user.create({
      data: { ...user, customer: { create: customer } },
      select: publicUserSelect,
    }),
};