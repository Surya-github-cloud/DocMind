/**
 * Central configuration for the backend.
 * Keep environment handling isolated from server bootstrap.
 */

import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

