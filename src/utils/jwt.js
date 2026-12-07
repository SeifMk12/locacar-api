import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ALG = 'HS256';
const ACCESS_TOKEN_TTL = '15m';

export const signAccessToken = (user) =>
  jwt.sign({ sub: String(user.id), role: user.role }, env.JWT_ACCESS_SECRET, {
    algorithm: ALG,
    expiresIn: ACCESS_TOKEN_TTL,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: [ALG] });