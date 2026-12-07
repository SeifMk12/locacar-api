import { userRepository } from '../repositories/user.repository.js';
import { refreshTokenRepository } from '../repositories/refresh-token.repository.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAccessToken } from '../utils/jwt.js';
import {
  generateRefreshToken,
  hashRefreshToken,
  refreshTokenExpiry,
} from '../utils/refresh-token.js';
import { AppError } from '../utils/app-error.js';

async function issueSession(user) {
  const refreshToken = generateRefreshToken();
  await refreshTokenRepository.create({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshTokenExpiry(),
  });
  return { accessToken: signAccessToken(user), refreshToken, user: publicOf(user) };
}

const publicOf = ({ id, name, email, role, createdAt, updatedAt }) =>
  ({ id, name, email, role, createdAt, updatedAt });

export async function register(data) {
  if (await userRepository.findByEmail(data.email)) {
    throw new AppError(409, 'Email déjà utilisé');
  }
  const password = await hashPassword(data.password);
  // Rôle figé à CLIENT côté serveur
  return userRepository.createWithCustomer({
    user: {
      name: `${data.firstName} ${data.lastName}`,
      email: data.email,
      password,
      role: 'CLIENT',
    },
    customer: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      licenseNumber: data.licenseNumber,
    },
  });
}

export async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  const valid = user && (await verifyPassword(user.password, password));
  if (!valid) throw new AppError(401, 'Identifiants invalides');
  return issueSession(user);
}

// Rotation : l'ancien refresh token est révoqué et un nouveau est émis
export async function refresh(rawToken) {
  const tokenHash = hashRefreshToken(rawToken);
  const record = await refreshTokenRepository.findValidByHash(tokenHash);
  if (!record) throw new AppError(401, 'Session invalide ou expirée');

  const { count } = await refreshTokenRepository.revokeByHash(tokenHash);
  if (count === 0) throw new AppError(401, 'Session déjà utilisée');

  return issueSession(record.user);
}

export async function logout(rawToken) {
  if (rawToken) await refreshTokenRepository.revokeByHash(hashRefreshToken(rawToken));
}

export async function logoutAll(userId) {
  await refreshTokenRepository.revokeAllForUser(userId);
}

export async function me(userId) {
  const user = await userRepository.findPublicById(userId);
  if (!user) throw new AppError(404, 'Utilisateur introuvable');
  return user;
}