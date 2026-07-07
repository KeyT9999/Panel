import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { JobProcessorService } from './job-processor.service';
import { Job, JobSchema } from '../../common/database/schemas/job.schema';
import { CreditsModule } from '../credits/credits.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Job.name, schema: JobSchema }]),
    CreditsModule,
    AiModule,
  ],
  controllers: [JobsController],
  providers: [JobsService, JobProcessorService],
  exports: [JobsService, JobProcessorService],
})
export class JobsModule {}
