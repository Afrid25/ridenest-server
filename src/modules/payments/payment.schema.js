import { z } from 'zod';

export const initSchema = z.object({
  bookingId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid booking id'),
});
