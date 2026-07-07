"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const ioredis_1 = __importDefault(require("ioredis"));
let HealthController = class HealthController {
    connection;
    configService;
    redisClient;
    constructor(connection, configService) {
        this.connection = connection;
        this.configService = configService;
        // Instantiate a temporary redis client for pinging
        const host = this.configService.get('redis.host') || 'localhost';
        const port = this.configService.get('redis.port') || 6379;
        this.redisClient = new ioredis_1.default({
            host,
            port,
            lazyConnect: true,
            maxRetriesPerRequest: 1,
        });
    }
    async checkHealth(res) {
        // 1. Check MongoDB
        const isDbConnected = this.connection.readyState === 1;
        const dbStatus = isDbConnected ? 'connected' : 'disconnected';
        // 2. Check Redis
        let redisStatus = 'disconnected';
        try {
            await this.redisClient.connect();
            const pingResult = await this.redisClient.ping();
            if (pingResult === 'PONG') {
                redisStatus = 'connected';
            }
            await this.redisClient.quit();
        }
        catch (_err) {
            redisStatus = 'disconnected';
            // Close client properly if connection error occurs
            this.redisClient.disconnect();
        }
        const overallHealthy = isDbConnected && redisStatus === 'connected';
        const statusPayload = {
            status: overallHealthy ? 'ok' : 'error',
            timestamp: new Date().toISOString(),
            services: {
                api: 'up',
                mongodb: dbStatus,
                redis: redisStatus,
            },
        };
        return res
            .status(overallHealthy ? common_1.HttpStatus.OK : common_1.HttpStatus.SERVICE_UNAVAILABLE)
            .json(statusPayload);
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "checkHealth", null);
exports.HealthController = HealthController = __decorate([
    (0, common_1.Controller)('health'),
    __param(0, (0, mongoose_1.InjectConnection)()),
    __metadata("design:paramtypes", [Function, Function])
], HealthController);
//# sourceMappingURL=health.controller.js.map