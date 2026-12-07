import { prisma } from '../database/prisma.js';

const agencySelect = { id: true, name: true, city: true };

export const vehicleRepository = {
  findManyAndCount: ({ where, orderBy, skip, take }) =>
    prisma.$transaction([
      prisma.vehicle.findMany({ where, orderBy, skip, take, include: { agency: { select: agencySelect } } }),
      prisma.vehicle.count({ where }),
    ]),

  findById: (id) =>
    prisma.vehicle.findUnique({ where: { id }, include: { agency: { select: agencySelect } } }),

  create: (data) => prisma.vehicle.create({ data }),
  update: (id, data) => prisma.vehicle.update({ where: { id }, data }),
  remove: (id) => prisma.vehicle.delete({ where: { id } }),

  // Verrou pessimiste MySQL : les autres transactions qui réservent ce véhicule attendent
  lockForUpdate: async (id, tx) => {
    const rows = await tx.$queryRaw`SELECT id, dailyPrice, available FROM Vehicle WHERE id = ${id} FOR UPDATE`;
    return rows[0] ?? null;
  },
};