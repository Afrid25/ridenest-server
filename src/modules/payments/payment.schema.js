import { z } from 'zod';

export const initSchema = z.object({
  bookingId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid booking id'),
});

// Stripe er Checkout Session id dekhte cs_test_... ba cs_live_... er moto.
export const confirmSchema = z.object({
  sessionId: z.string().regex(/^cs_[A-Za-z0-9_]{5,200}$/, 'Invalid session id'),
});
