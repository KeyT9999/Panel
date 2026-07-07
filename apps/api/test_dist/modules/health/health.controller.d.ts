import type { Connection } from 'mongoose';
import type { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
export declare class HealthController {
    private readonly connection;
    private readonly configService;
    private readonly redisClient;
    constructor(connection: Connection, configService: ConfigService);
    checkHealth(res: Response): Promise<Response<any, Record<string, any>>>;
}
//# sourceMappingURL=health.controller.d.ts.map