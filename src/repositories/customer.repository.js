import { prisma } from '../database/prisma.js';
import { ACTIVE_STATUSES } from './reservation.repository.js';

export const customerRepository = {
  findMany: () => prisma.customer.findMany({ orderBy: { lastName: 'asc' } }),
  findById: (id) => prisma.customer.findUnique({ where: { id } }),
  findByUserId: (userId) => prisma.customer.findUnique({ where: { userId } }),
  create: (data) => prisma.customer.create({ data }),
  update: (id, data) => prisma.customer.update({ where: { id }, data }),
  remove: (id) => prisma.customer.delete({ where: { id } }),
  countActiveReservations: (customerId) =>
    prisma.reservation.count({ where: { customerId, status: { in: ACTIVE_STATUSES } } }),
};