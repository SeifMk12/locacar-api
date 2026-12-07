import { verifyAccessToken } from '../utils/jwt.js';
import { AppError } from '../utils/app-error.js';

export const authenticate = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new AppError(401, 'Token manquant'));

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    next(new AppError(401, 'Token invalide ou expiré'));
  }
};