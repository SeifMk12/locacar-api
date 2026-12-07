import * as authService from '../services/auth.service.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

const REFRESH_COOKIE = 'refreshToken';
const cookieBase = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
};

const setRefreshCookie = (res, token) =>
  res.cookie(REFRESH_COOKIE, token, {
    ...cookieBase,
    maxAge: env.REFRESH_TOKEN_DAYS * 86_400_000,
  });

export const register = async (req, res) => {
  const user = await authService.register(req.validated.body);
  res.status(201).json(user);
};

export const login = async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.login(req.validated.body);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ accessToken, user });
};

export const refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw new AppError(401, 'Refresh token manquant');
  const { accessToken, refreshToken, user } = await authService.refresh(token);
  setRefreshCookie(res, refreshToken);
  res.json({ accessToken, user });
};

export const logout = async (req, res) => {
  await authService.logout(req.cookies?.[REFRESH_COOKIE]);
  res.clearCookie(REFRESH_COOKIE, cookieBase);
  res.status(204).end();
};

export const logoutAll = async (req, res) => {
  await authService.logoutAll(req.user.id);
  res.clearCookie(REFRESH_COOKIE, cookieBase);
  res.status(204).end();
};

export const me = async (req, res) => {
  res.json(await authService.me(req.user.id));
};