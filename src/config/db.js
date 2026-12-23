import mongoose from 'mongoose';
import { env } from './env.js';

// Vercel e app onek bar start hoy, tai connection ekta promise e cache kore rakhi.
let connectionPromise = null;

export function connectDB() {
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(env.mongoUri).catch((error) => {
      // Fail korle cache muche dei, nahole porer request o sob shomoy fail korbe.
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}
