import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../../config/env.js';
import { User } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';

const BCRYPT_COST = 10;
const googleClient = new OAuth2Client();

// passwordHash ar googleId kokhono response e jabe na.
export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    status: user.status,
  };
}

// Token e shudhu user id (sub) rakhi, role na. Role badlale purono token e bhul role thakbe.
function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '1d',
  });
}

function assertNotBlocked(user) {
  if (user.status === 'blocked') throw new AppError(403, 'Your account is blocked');
}

export async function register({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    const user = await User.create({ name, email, passwordHash, role });
    return { user: toPublicUser(user), token: signToken(user) };
  } catch (error) {
    // 11000 = unique index e duplicate email dhora porse.
    if (error.code === 11000) throw new AppError(409, 'Email already registered');
    throw error;
  }
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  // User nei / Google user / password vul: tinta case e ek-i message, jate email guess kora na jay.
  const passwordMatches = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordMatches) throw new AppError(401, 'Invalid email or password');

  assertNotBlocked(user);
  return { user: toPublicUser(user), token: signToken(user) };
}

async function verifyGoogleCredential(credential) {
  try {
    // audience na dile onno website er jonno banano Google token o cholto.
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });
    return ticket.getPayload();
  } catch {
    throw new AppError(401, 'Invalid Google token');
  }
}

export async function googleLogin({ credential, role }) {
  const { sub, email, email_verified, name, picture } = await verifyGoogleCredential(credential);
  if (!email_verified) throw new AppError(401, 'Google email is not verified');

  const existing = await User.findOne({ googleId: sub });
  if (existing) {
    assertNotBlocked(existing);
    return { user: toPublicUser(existing), token: signToken(existing) };
  }

  // Email e password account thakle link kori na, nahole onno karo email diye account hijack hote pare.
  const emailOwner = await User.findOne({ email: email.toLowerCase() });
  if (emailOwner) throw new AppError(409, 'Please log in with your password');

  // role shudhu notun account e kaj kore, tai login kore role badla jay na.
  const user = await User.create({
    name,
    email,
    googleId: sub,
    avatarUrl: picture,
    role,
  });
  return { user: toPublicUser(user), token: signToken(user) };
}
