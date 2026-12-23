import { z } from 'zod';

// Email trim + lowercase kore tarpor check kori, tai "A@x.com" ar "a@x.com" ek-i.
const email = z.string().trim().toLowerCase().pipe(z.email('Invalid email'));

// Admin ekhane nei, tai role: "admin" pathale 400 hobe.
const publicRole = z.enum(['customer', 'owner']);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be 2 to 60 characters').max(60, 'Name must be 2 to 60 characters'),
  email,
  // bcrypt shudhu prothom 72 byte dekhe, tai 64 er upore dei na.
  password: z.string().min(8, 'Password must be 8 to 64 characters').max(64, 'Password must be 8 to 64 characters'),
  role: publicRole.default('customer'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const googleSchema = z.object({
  credential: z.string().min(1, 'Credential is required'),
  role: publicRole.default('customer'),
});
