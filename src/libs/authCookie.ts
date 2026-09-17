import { AUTH_DURATION } from './config';
import { isProduction } from './env';

export function authCookieOptions() {
  return {
    maxAge: AUTH_DURATION * 3600 * 1000,
    httpOnly: true,
    secure: isProduction,
    sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
  };
}
