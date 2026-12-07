import { statisticsRepository as repo } from '../repositories/statistics.repository.js';
import { computeBillableDays } from '../utils/date-range.js';

export async function general() {
  const now = new Date();
  const [totalVehicles, availableVehicles, totalCustomers, totalReservations, ongoingReservations] =
    await Promise.all([
      repo.countVehicles(),
      repo.countAvailableVehicles(),
      repo.countCustomers(),
      repo.countReservations(),
      repo.countOngoing(now),
    ]);
  return { totalVehicles, availableVehicles, totalCustomers, totalReservations, ongoingReservations };
}

// Année définie par la date de début de location
export async function reservations(year) {
  const where = {
    startDate: {
      gte: new Date(Date.UTC(year, 0, 1)),
      lt: new Date(Date.UTC(year + 1, 0, 1)),
    },
  };

  const [total, revenue, rows, mostReservedVehicle] = await Promise.all([
    repo.countReservations(where),
    repo.revenueCompleted(where),
    repo.findPeriodRows(where),
    repo.mostReservedVehicle(where),
  ]);

  const averageRentalDays = rows.length
    ? rows.reduce((sum, r) => sum + computeBillableDays(r.startDate, r.endDate), 0) / rows.length
    : 0;

  return {
    year,
    totalReservations: total,
    revenue: Number(revenue._sum.totalPrice ?? 0),
    averageRentalDays: Math.round(averageRentalDays * 100) / 100,
    mostReservedVehicle,
  };
}