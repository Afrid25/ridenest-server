import { z } from 'zod';
import { countDays, isRealDate, todayInDhaka } from '../../utils/dates.js';

const MAX_DAYS = 30;
const MAX_QUERY_LIMIT = 24;
const STATUSES = ['pending', 'paid', 'approved', 'completed', 'rejected', 'cancelled', 'expired'];

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
  .refine(isRealDate, 'This date does not exist');

// Create ar edit dui jaygay-i ek-i date rule, tai ekhane ekbar likhi.
function withDateRules(schema) {
  return schema
    .refine((data) => data.startDate >= todayInDhaka(), {
      path: ['startDate'],
      message: 'Start date cannot be in the past',
    })
    .refine((data) => data.endDate >= data.startDate, {
      path: ['endDate'],
      message: 'End date cannot be before start date',
    })
    .refine((data) => countDays(data.startDate, data.endDate) <= MAX_DAYS, {
      path: ['endDate'],
      message: `You can book at most ${MAX_DAYS} days`,
    });
}

const dates = z.object({ startDate: dateString, endDate: dateString });

// total, ownerId, customerId, status ekhane nei, tai body te pathale Zod fele dey.
export const createBookingSchema = withDateRules(
  dates.extend({
    vehicleId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid vehicle'),
    rentalMode: z.enum(['self_drive', 'with_driver']),
  })
);

export const editBookingSchema = withDateRules(dates);

export const decisionSchema = z.object({ decision: z.enum(['approved', 'rejected']) });

export const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_QUERY_LIMIT).default(12),
});
