import { env } from '../../config/env.js';
import * as authService from './auth.service.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// clearCookie e o hubohu ek option dite hoy, nahole logout kaj kore na. Tai ek jaygay rakhi.
const cookieOptions = {
  httpOnly: true, // JavaScript cookie porte parbe na, XSS e token churi kothin
  secure: env.nodeEnv === 'production', // local e http, live e https
  sameSite: 'lax', // onno site theke POST e cookie jay na (CSRF komay)
  path: '/',
};

function sendSession(res, status, { user, token }) {
  res.cookie('token', token, { ...cookieOptions, maxAge: ONE_DAY_MS });
  res.status(status).json({ success: true, data: user });
}

export async function register(req, res) {
  const session = await authService.register(req.body);
  sendSession(res, 201, session);
}

export async function login(req, res) {
  const session = await authService.login(req.body);
  sendSession(res, 200, session);
}

export async function google(req, res) {
  const session = await authService.googleLogin(req.body);
  sendSession(res, 200, session);
}

export function logout(req, res) {
  res.clearCookie('token', cookieOptions);
  res.json({ success: true, data: null });
}

// req.user ta verifyToken age boshiye diyeche.
export function me(req, res) {
  res.json({ success: true, data: authService.toPublicUser(req.user) });
}
