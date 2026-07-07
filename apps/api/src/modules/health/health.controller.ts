import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import type { Response } from 'express';

@Controller('health')
export class HealthController {
  private readonly redisClient: Redis;

  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly configService: ConfigService,
  ) {
    // Instantiate a temporary redis client for pinging
    const host = this.configService.get<string>('redis.host') || 'localhost';
    const port = this.configService.get<number>('redis.port') || 6379;
    this.redisClient = new Redis({
      host,
      port,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
  }

  @Get()
  async checkHealth(@Res() res: Response) {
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
    } catch (_err) {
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
      .status(overallHealthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE)
      .json(statusPayload);
  }
}
