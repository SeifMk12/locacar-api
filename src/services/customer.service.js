import { customerRepository } from '../repositories/customer.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/app-error.js';

async function getOrFail(id) {
  const customer = await customerRepository.findById(id);
  if (!customer) throw new AppError(404, 'Client introuvable');
  return customer;
}

// Lecture : un client ne voit que son propre profil
function assertCanRead(user, customer) {
  if (user.role === 'CLIENT' && customer.userId !== user.id) {
    throw new AppError(403, 'Accès interdit à ce profil');
  }
}

// Écriture : un administrateur, ou le client propriétaire. Un agent ne modifie pas.
function assertCanWrite(user, customer) {
  if (user.role === 'ADMIN') return;
  if (user.role === 'CLIENT' && customer.userId === user.id) return;
  throw new AppError(403, 'Modification interdite pour ce profil');
}

export const list = () => customerRepository.findMany();

export async function getById(user, id) {
  const customer = await getOrFail(id);
  assertCanRead(user, customer);
  return customer;
}

export async function create(data) {
  if (!(await userRepository.findPublicById(data.userId))) {
    throw new AppError(404, 'Utilisateur introuvable');
  }
  return customerRepository.create(data); // P2002 si le compte a déjà un profil → 409
}

export async function update(user, id, data) {
  const customer = await getOrFail(id);
  assertCanWrite(user, customer);
  return customerRepository.update(id, data);
}

export async function remove(id) {
  await getOrFail(id);
  if ((await customerRepository.countActiveReservations(id)) > 0) {
    throw new AppError(409, 'Client avec réservations actives : suppression refusée');
  }
  await customerRepository.remove(id); // P2003 si historique de réservations → 409
}