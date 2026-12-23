import { z } from 'zod';

// next.config.mjs er remotePatterns er shathe milano, onno host dile next/image crash kore.
const ALLOWED_IMAGE_HOSTS = ['images.unsplash.com'];
const MAX_QUERY_LIMIT = 24;

const imageUrl = z
  .url({ protocol: /^https$/, message: 'Image must be an HTTPS URL' })
  .refine((url) => ALLOWED_IMAGE_HOSTS.includes(new URL(url).hostname), 'Image host is not allowed');

const vehicleFields = z.object({
  category: z.enum(['car', 'bike']),
  title: z.string().trim().min(3, 'Title must be 3 to 80 characters').max(80, 'Title must be 3 to 80 characters'),
  brand: z.string().trim().min(1, 'Brand is required').max(40),
  location: z.string().trim().min(1, 'Location is required').max(60),
  description: z.string().trim().max(1000, 'Description is too long').optional(),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1),
  images: z.array(imageUrl).min(1, 'Add at least 1 image').max(5, 'Maximum 5 images'),
  pricePerDay: z.number().int('Price must be a whole number').min(100).max(15000),
  rentalModes: z.array(z.enum(['self_drive', 'with_driver'])).min(1, 'Choose a rental mode'),
});

// Bike e driver nei. Create e category body te thake, tai ekhanei check kori.
export const createVehicleSchema = vehicleFields.refine(
  (data) => !(data.category === 'bike' && data.rentalModes.includes('with_driver')),
  { path: ['rentalModes'], message: 'A bike cannot be rented with a driver' }
);

// category bad: create er pore badlano jay na. Update e saved category'r shathe service e milai.
export const updateVehicleSchema = vehicleFields
  .omit({ category: true })
  .partial()
  .extend({ status: z.enum(['published', 'hidden']).optional() })
  .refine((data) => Object.keys(data).length > 0, 'Send at least one field to update');

// Query string shob string, tai z.coerce diye number banai. Array/object dile NaN hoye 400 hoy.
export const listQuerySchema = z
  .object({
    search: z.string().trim().max(50, 'Search is too long').optional(),
    category: z.enum(['car', 'bike']).optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    sort: z.enum(['latest', 'price_asc', 'price_desc']).default('latest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(MAX_QUERY_LIMIT).default(12),
  })
  .refine(
    (q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice,
    { path: ['minPrice'], message: 'minPrice cannot be more than maxPrice' }
  );
