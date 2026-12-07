import { prisma } from '../database/prisma.js';

export const statisticsRepository = {
  countVehicles: () => prisma.vehicle.count(),
  countAvailableVehicles: () => prisma.vehicle.count({ where: { available: true } }),
  countCustomers: () => prisma.customer.count(),
  countReservations: (where = {}) => prisma.reservation.count({ where }),
  countOngoing: (now) =>
    prisma.reservation.count({
      where: { status: 'CONFIRMED', startDate: { lte: now }, endDate: { gt: now } },
    }),
  revenueCompleted: (where) =>
    prisma.reservation.aggregate({
      where: { ...where, status: 'COMPLETED' },
      _sum: { totalPrice: true },
    }),
  findPeriodRows: (where) =>
    prisma.reservation.findMany({
      where: { ...where, status: { not: 'CANCELLED' } },
      select: { startDate: true, endDate: true },
    }),
  mostReservedVehicle: async (where = {}) => {
    const [top] = await prisma.reservation.groupBy({
      by: ['vehicleId'],
      where,
      _count: { vehicleId: true },
      orderBy: { _count: { vehicleId: 'desc' } },
      take: 1,
    });
    if (!top) return null;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: top.vehicleId },
      select: { id: true, brand: true, model: true, registration: true },
    });
    return { ...vehicle, reservationsCount: top._count.vehicleId };
  },
};