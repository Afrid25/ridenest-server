import dotenv from 'dotenv';

dotenv.config({ quiet: true });

// Shudhu ekhon porjonto jegulo use hocche segulo-i required.
// Notun feature e notun variable lagle ekhane add korbo.
const required = [
  'MONGODB_URI',
  'JWT_SECRET',
  'GOOGLE_CLIENT_ID',
  'STRIPE_SECRET_KEY',
  'CLIENT_URL',
];

// Server start er shomoy-i dhora porbe, request er majhkhane na.
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing environment variables: ${missing.join(', ')}`);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  // Last e slash nei. Payment er por browser ke ei URL e pathai.
  clientUrl: process.env.CLIENT_URL,
};
