import { prisma } from './prisma.js';

// Toutes les opérations de réservation passent ici (voir README : stratégie de transactions)
export const runInTransaction = (fn) =>
  prisma.$transaction(fn, { maxWait: 5000, timeout: 10000 });