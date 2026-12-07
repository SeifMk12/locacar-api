import crypto from 'node:crypto';
import { env } from '../config/env.js';

// Le token brut n'est jamais stocké : seul son hash SHA-256 l'est en base
export const generateRefreshToken = () => crypto.randomBytes(48).toString('hex');
export const hashRefreshToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
export const refreshTokenExpiry = () => new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86_400_000);