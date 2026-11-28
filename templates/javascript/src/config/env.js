import dotenv from 'dotenv';

dotenv.config();

function getEnvVar(key, defaultValue) {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value ?? defaultValue;
}

export const config = {
  PORT: parseInt(getEnvVar('PORT', '3000'), 10),
  NODE_ENV: getEnvVar('NODE_ENV', 'development'),
  CLIENT_URL: getEnvVar('CLIENT_URL', 'http://localhost:5173'),
};