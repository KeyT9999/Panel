import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
}));

export const databaseConfig = registerAs('database', () => ({
  uri: process.env.MONGODB_URI,
}));

export const redisConfig = registerAs('redis', () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
}));

export const jwtConfig = registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'change-me-in-production',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'change-me-in-production-refresh',
  expiresIn: '15m',
  refreshExpiresIn: '7d',
}));

export const storageConfig = registerAs('storage', () => ({
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
}));

export const payosConfig = registerAs('payos', () => ({
  clientId: process.env.PAYOS_CLIENT_ID,
  apiKey: process.env.PAYOS_API_KEY,
  checksumKey: process.env.PAYOS_CHECKSUM_KEY,
  returnUrl: process.env.PAYOS_RETURN_URL,
  cancelUrl: process.env.PAYOS_CANCEL_URL,
  endpoint: process.env.PAYOS_ENDPOINT,
}));

export const recaptchaConfig = registerAs('recaptcha', () => ({
  secretKey: process.env.RECAPTCHA_SECRET_KEY,
  siteKey: process.env.RECAPTCHA_SITE_KEY,
  allowedHostnames: process.env.RECAPTCHA_ALLOWED_HOSTNAMES?.split(',') || ['localhost', '127.0.0.1'],
  minScore: parseFloat(process.env.RECAPTCHA_MIN_SCORE || '0.5'),
}));

export const aiConfig = registerAs('ai', () => ({
  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  fluxEndpoint: process.env.FLUX_ENDPOINT,
}));

