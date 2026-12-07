import { prisma } from '../database/prisma.js';

export const agencyRepository = {
  findMany: () => prisma.agency.findMany({ orderBy: { name: 'asc' } }),
  findById: (id) => prisma.agency.findUnique({ where: { id } }),
  countVehicles: (agencyId) => prisma.vehicle.count({ where: { agencyId } }),
  create: (data) => prisma.agency.create({ data }),
  update: (id, data) => prisma.agency.update({ where: { id }, data }),
  remove: (id) => prisma.agency.delete({ where: { id } }),
};