import { Prisma } from '@prisma/client';
import { AppError } from '../utils/app-error.js';

export const notFound = (req, res) =>
  res.status(404).json({ error: `Route introuvable : ${req.method} ${req.path}` });

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': // contrainte unique (email, immatriculation, permis...)
        return res.status(409).json({ error: 'Valeur déjà utilisée', fields: err.meta?.target });
      case 'P2003': // contrainte de clé étrangère (élément lié)
        return res.status(409).json({ error: 'Opération impossible : élément lié à d\'autres données' });
      case 'P2025': // enregistrement introuvable
        return res.status(404).json({ error: 'Ressource introuvable' });
    }
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalide' });
  }

  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
};