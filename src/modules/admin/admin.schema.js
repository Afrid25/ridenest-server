import { z } from 'zod';

const MAX_QUERY_LIMIT = 24;

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_QUERY_LIMIT).default(12),
};

export const userListQuerySchema = z.object({
  search: z.string().trim().max(60).optional(),
  role: z.enum(['customer', 'owner', 'admin']).optional(),
  status: z.enum(['active', 'blocked']).optional(),
  ...pagination,
});

export const paymentListQuerySchema = z.object({
  status: z.enum(['initiated', 'paid', 'failed', 'cancelled', 'refund_due', 'refunded']).optional(),
  ...pagination,
});

// Admin role ei bonaano jay na, tai ekhane admin nei. Prothom admin seed script ei banay.
export const roleSchema = z.object({ role: z.enum(['customer', 'owner']) });

export const statusSchema = z.object({ status: z.enum(['active', 'blocked']) });
