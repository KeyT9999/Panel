"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const nestjs_pino_1 = require("nestjs-pino");
// Feature modules
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const billing_module_1 = require("./modules/billing/billing.module");
const credits_module_1 = require("./modules/credits/credits.module");
const jobs_module_1 = require("./modules/jobs/jobs.module");
const queue_module_1 = require("./modules/queue/queue.module");
const storage_module_1 = require("./modules/storage/storage.module");
const ai_module_1 = require("./modules/ai/ai.module");
const prompt_module_1 = require("./modules/prompt/prompt.module");
const history_module_1 = require("./modules/history/history.module");
const admin_module_1 = require("./modules/admin/admin.module");
const health_module_1 = require("./modules/health/health.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            // Global config
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env.local', '.env'],
            }),
            // Structured logging
            nestjs_pino_1.LoggerModule.forRoot({
                pinoHttp: {
                    transport: process.env.NODE_ENV !== 'production'
                        ? { target: 'pino-pretty', options: { singleLine: true } }
                        : undefined,
                },
            }),
            // MongoDB via Mongoose
            mongoose_1.MongooseModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    uri: config.get('MONGODB_URI'),
                }),
            }),
            // Feature modules
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            billing_module_1.BillingModule,
            credits_module_1.CreditsModule,
            jobs_module_1.JobsModule,
            queue_module_1.QueueModule,
            storage_module_1.StorageModule,
            ai_module_1.AiModule,
            prompt_module_1.PromptModule,
            history_module_1.HistoryModule,
            admin_module_1.AdminModule,
            health_module_1.HealthModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map