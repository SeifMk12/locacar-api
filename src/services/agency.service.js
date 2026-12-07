import { agencyRepository } from '../repositories/agency.repository.js';
import { AppError } from '../utils/app-error.js';

async function getOrFail(id) {
  const agency = await agencyRepository.findById(id);
  if (!agency) throw new AppError(404, 'Agence introuvable');
  return agency;
}

export const list = () => agencyRepository.findMany();
export const getById = (id) => getOrFail(id);
export const create = (data) => agencyRepository.create(data);

export async function replace(id, data) {
  await getOrFail(id);
  return agencyRepository.update(id, data);
}

export const update = replace;

// Stratégie retenue : refuser la suppression d'une agence qui possède encore des véhicules
export async function remove(id) {
  await getOrFail(id);
  if ((await agencyRepository.countVehicles(id)) > 0) {
    throw new AppError(409, 'Agence possédant des véhicules : suppression refusée');
  }
  await agencyRepository.remove(id);
}