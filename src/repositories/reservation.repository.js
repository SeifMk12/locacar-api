import { prisma } from '../database/prisma.js';

export const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED'];

const include = {
  customer: { select: { id: true, firstName: true, lastName: true, email: true } },
  vehicle: { select: { id: true, brand: true, model: true, registration: true } },
};

// Le paramètre `db` permet d'utiliser la même méthode dans ou hors transaction
export const reservationRepository = {
  findAll: (where) =>
    prisma.reservation.findMany({ where, include, orderBy: { createdAt: 'desc' } }),

  findRecent: (where, take) =>
    prisma.reservation.findMany({ where, include, orderBy: { createdAt: 'desc' }, take }),

  findById: (id, db = prisma) =>
    db.reservation.findUnique({ where: { id }, include }),

  // Règle de chevauchement en intervalles semi-ouverts, uniquement sur réservations actives
  findOverlapping: ({ vehicleId, startDate, endDate, excludeId }, db = prisma) =>
    db.reservation.findFirst({
      where: {
        vehicleId,
        status: { in: ACTIVE_STATUSES },
        startDate: { lt: endDate },
        endDate: { gt: startDate },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    }),

  countActiveByVehicle: (vehicleId) =>
    prisma.reservation.count({ where: { vehicleId, status: { in: ACTIVE_STATUSES } } }),

  create: (data, db = prisma) => db.reservation.create({ data, include }),

  // Mise à jour conditionnelle : ne réussit que si le statut est encore celui attendu
  updateStatusFrom: (id, fromStatuses, status, db = prisma) =>
    db.reservation.updateMany({
      where: { id, status: { in: fromStatuses } },
      data: { status },
    }),
};