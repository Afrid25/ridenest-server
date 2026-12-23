import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function verifyToken(req, res, next) {
  const token = req.cookies.token;
  if (!token) throw new AppError(401, 'Please log in');

  let payload;
  try {
    // verify signature check kore, decode kore na. algorithms dile onno algorithm er token nei na.
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Session expired. Please log in again');
  }

  // Protibar DB theke user ani, tai block korle sathe sathe kaj kore.
  const user = await User.findById(payload.sub);
  if (!user) throw new AppError(401, 'Please log in');
  if (user.status === 'blocked') throw new AppError(403, 'Your account is blocked');

  req.user = user;
  next();
}
