"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiConfig = exports.storageConfig = exports.jwtConfig = exports.redisConfig = exports.databaseConfig = exports.appConfig = void 0;
const config_1 = require("@nestjs/config");
exports.appConfig = (0, config_1.registerAs)('app', () => ({
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
}));
exports.databaseConfig = (0, config_1.registerAs)('database', () => ({
    uri: process.env.MONGODB_URI,
}));
exports.redisConfig = (0, config_1.registerAs)('redis', () => ({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
}));
exports.jwtConfig = (0, config_1.registerAs)('jwt', () => ({
    secret: process.env.JWT_SECRET || 'change-me-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'change-me-in-production-refresh',
    expiresIn: '15m',
    refreshExpiresIn: '7d',
}));
exports.storageConfig = (0, config_1.registerAs)('storage', () => ({
    accessKey: process.env.R2_ACCESS_KEY,
    secretKey: process.env.R2_SECRET_KEY,
    bucket: process.env.R2_BUCKET,
    endpoint: process.env.R2_ENDPOINT,
}));
exports.aiConfig = (0, config_1.registerAs)('ai', () => ({
    openaiApiKey: process.env.OPENAI_API_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    fluxEndpoint: process.env.FLUX_ENDPOINT,
}));
//# sourceMappingURL=index.js.map