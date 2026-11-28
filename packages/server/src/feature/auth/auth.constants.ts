import { CookieOptions } from 'express';

export const AUTH_COOKIE_NAME = 'scspacetoken';

export const SESSION_TTL_SEC = 60 * 60 * 3;

export const SESSION_TTL_MS = SESSION_TTL_SEC * 1000;

export const SESSION_REFRESH_INTERVAL_SEC = 60 * 5;

export const AUTH_COOKIE_OPTIONS: CookieOptions = {
    maxAge: SESSION_TTL_MS,
    secure: true,
    sameSite: 'none',
    httpOnly: true,
    path: '/',
};