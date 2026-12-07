import { vehicleRepository } from '../repositories/vehicle.repository.js';
import { agencyRepository } from '../repositories/agency.repository.js';
import { reservationRepository } from '../repositories/reservation.repository.js';
import { AppError } from '../utils/app-error.js';

function buildWhere(q) {
  const where = {};
  if (q.brand) where.brand = { contains: q.brand };
  if (q.category) where.category = q.category;
  if (q.maxPrice !== undefined) where.dailyPrice = { lte: q.maxPrice };
  if (q.available !== undefined) where.available = q.available;
  return where;
}

export async function list(q) {
  const where = buildWhere(q);
  const [data, total] = await vehicleRepository.findManyAndCount({
    where,
    orderBy: { [q.sort]: q.order },
    skip: (q.page - 1) * q.limit,
    take: q.limit,
  });
  return {
    data,
    pagination: {
      page: q.page,
      limit: q.limit,
      total,
      totalPages: Math.ceil(total / q.limit),
    },
  };
}

export async function getById(id) {
  const vehicle = await vehicleRepository.findById(id);
  if (!vehicle) throw new AppError(404, 'Véhicule introuvable');
  return vehicle;
}

async function ensureAgency(agencyId) {
  if (!(await agencyRepository.findById(agencyId))) throw new AppError(404, 'Agence introuvable');
}

export async function create(data) {
  await ensureAgency(data.agencyId);
  return vehicleRepository.create(data); // P2002 si immatriculation dupliquée → 409
}

export async function replace(id, data) {
  await getById(id);
  await ensureAgency(data.agencyId);
  return vehicleRepository.update(id, data);
}

export async function update(id, data) {
  await getById(id);
  if (data.agencyId) await ensureAgency(data.agencyId);
  return vehicleRepository.update(id, data);
}

export async function remove(id) {
  await getById(id);
  if ((await reservationRepository.countActiveByVehicle(id)) > 0) {
    throw new AppError(409, 'Véhicule lié à une réservation active, suppression refusée');
  }
  // Un véhicule ayant un historique (réservations terminées/annulées) reste protégé par la clé étrangère (P2003 → 409)
  await vehicleRepository.remove(id);
}