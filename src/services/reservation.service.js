import { reservationRepository, ACTIVE_STATUSES } from '../repositories/reservation.repository.js';
import { vehicleRepository } from '../repositories/vehicle.repository.js';
import { customerRepository } from '../repositories/customer.repository.js';
import { runInTransaction } from '../database/transaction.js';
import { computeBillableDays } from '../utils/date-range.js';
import { AppError } from '../utils/app-error.js';

// Retourne l'id du profil client rattaché à l'utilisateur, ou null
async function ownCustomerId(user) {
  if (user.role !== 'CLIENT') return null;
  const own = await customerRepository.findByUserId(user.id);
  return own?.id ?? -1; // -1 : aucun profil, donc aucun résultat
}

// Ne jamais faire confiance au customerId du navigateur pour un CLIENT
async function resolveCustomerId(user, requestedId) {
  if (user.role === 'CLIENT') {
    const ownId = await ownCustomerId(user);
    if (ownId === -1) throw new AppError(403, 'Aucun profil client associé à ce compte');
    if (requestedId && requestedId !== ownId) throw new AppError(403, 'Accès interdit à ce client');
    return ownId;
  }
  if (!requestedId) throw new AppError(400, 'customerId requis');
  const customer = await customerRepository.findById(requestedId);
  if (!customer) throw new AppError(404, 'Client introuvable');
  return customer.id;
}

async function getForUser(user, id) {
  const reservation = await reservationRepository.findById(id);
  if (!reservation) throw new AppError(404, 'Réservation introuvable');
  if (user.role === 'CLIENT' && reservation.customerId !== (await ownCustomerId(user))) {
    throw new AppError(403, 'Accès interdit à cette réservation');
  }
  return reservation;
}

export async function create(user, { vehicleId, startDate, endDate, customerId }) {
  const resolvedCustomerId = await resolveCustomerId(user, customerId);

  return runInTransaction(async (tx) => {
    // 1. Verrou sur le véhicule : les requêtes concurrentes sur ce véhicule attendent ici
    const vehicle = await vehicleRepository.lockForUpdate(vehicleId, tx);
    if (!vehicle) throw new AppError(404, 'Véhicule introuvable');
    if (!vehicle.available) throw new AppError(409, 'Véhicule indisponible');

    // 2. Chevauchement sur réservations PENDING / CONFIRMED
    const conflict = await reservationRepository.findOverlapping(
      { vehicleId, startDate, endDate },
      tx,
    );
    if (conflict) throw new AppError(409, 'Véhicule déjà réservé sur cette période');

    // 3. Prix calculé côté serveur
    const days = computeBillableDays(startDate, endDate);
    const totalPrice = (days * Number(vehicle.dailyPrice)).toFixed(2);

    return reservationRepository.create(
      {
        startDate,
        endDate,
        totalPrice,
        status: 'PENDING',
        customerId: resolvedCustomerId,
        vehicleId,
      },
      tx,
    );
  });
}

export async function list(user, { customerId, vehicleId }) {
  const where = {};
  if (vehicleId) where.vehicleId = vehicleId;
  if (user.role === 'CLIENT') where.customerId = await ownCustomerId(user);
  else if (customerId) where.customerId = customerId;
  return reservationRepository.findAll(where);
}

export async function recent(user, limit) {
  const where = user.role === 'CLIENT' ? { customerId: await ownCustomerId(user) } : {};
  return reservationRepository.findRecent(where, limit);
}

export async function getById(user, id) {
  return getForUser(user, id);
}

export async function cancel(user, id) {
  const reservation = await getForUser(user, id);
  const { count } = await reservationRepository.updateStatusFrom(id, ACTIVE_STATUSES, 'CANCELLED');
  if (count === 0) {
    throw new AppError(409, `Annulation impossible depuis le statut ${reservation.status}`);
  }
  return reservationRepository.findById(id);
}

export async function confirm(id) {
  return runInTransaction(async (tx) => {
    const reservation = await reservationRepository.findById(id, tx);
    if (!reservation) throw new AppError(404, 'Réservation introuvable');
    if (reservation.status !== 'PENDING') {
      throw new AppError(409, 'Seule une réservation PENDING peut être confirmée');
    }

    await vehicleRepository.lockForUpdate(reservation.vehicleId, tx);

    const conflict = await reservationRepository.findOverlapping(
      {
        vehicleId: reservation.vehicleId,
        startDate: reservation.startDate,
        endDate: reservation.endDate,
        excludeId: id,
      },
      tx,
    );
    if (conflict) throw new AppError(409, 'Le véhicule n\'est plus disponible sur cette période');

    const { count } = await reservationRepository.updateStatusFrom(id, ['PENDING'], 'CONFIRMED', tx);
    if (count === 0) throw new AppError(409, 'Statut modifié par une autre opération');

    return reservationRepository.findById(id, tx);
  });
}

export async function complete(id) {
  const { count } = await reservationRepository.updateStatusFrom(id, ['CONFIRMED'], 'COMPLETED');
  if (count === 0) {
    const exists = await reservationRepository.findById(id);
    if (!exists) throw new AppError(404, 'Réservation introuvable');
    throw new AppError(409, 'Seule une réservation CONFIRMED peut être terminée');
  }
  return reservationRepository.findById(id);
}