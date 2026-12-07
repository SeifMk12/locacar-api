import { prisma } from '../database/prisma.js';
import { publicUserSelect } from './user.repository.js';

export const refreshTokenRepository = {
  create: (data) => prisma.refreshToken.create({ data }),
  findValidByHash: (tokenHash) =>
    prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: { select: publicUserSelect } },
    }),
  revokeByHash: (tokenHash) =>
    prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  revokeAllForUser: (userId) =>
    prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
};