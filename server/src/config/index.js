import dotenv from 'dotenv';

dotenv.config();

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  nodeEnv: process.env.NODE_ENV ?? 'development',
  cookieName: process.env.COOKIE_NAME ?? 'token',
  cookieMaxAge: SEVEN_DAYS_MS,
};
