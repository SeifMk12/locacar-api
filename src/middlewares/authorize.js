import { AppError } from '../utils/app-error.js';

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError(403, 'Accès interdit pour ce rôle'));
  }
  next();
};