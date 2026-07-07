import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model} from 'mongoose';
import { Types } from 'mongoose';
import type { JobDocument } from '../../common/database/schemas/job.schema';
import { Job } from '../../common/database/schemas/job.schema';
import type { CreateJobDto } from './dtos/job.dtos';
import { CreditsService } from '../credits/credits.service';
import { JobProcessorService } from './job-processor.service';
import { CREDIT_COSTS } from '@panel/shared';

@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job.name) private readonly jobModel: Model<JobDocument>,
    private readonly creditsService: CreditsService,
    private readonly jobProcessorService: JobProcessorService,
  ) {}

  async createJob(userId: string, dto: CreateJobDto): Promise<Job> {
    // 1. Determine cost
    const cost = CREDIT_COSTS[dto.type] || 2;

    // 2. Create job in pending state
    const jobId = new Types.ObjectId();
    const job = new this.jobModel({
      _id: jobId,
      userId: new Types.ObjectId(userId),
      type: dto.type,
      status: 'pending',
      model: dto.model,
      prompt: dto.prompt,
      creditCost: cost,
      inputImageUrl: dto.inputImageUrl, // Save the input image URL
    });

    // 3. Deduct credits first (ledger transaction)
    // Ledger deduction is negative
    await this.creditsService.transact(
      userId,
      -cost,
      'usage',
      `Tạo tác vụ AI: ${dto.type} với model ${dto.model}`,
      jobId.toString(),
    );

    // Save job status
    await job.save();

    // 4. Trigger asynchronous execution in JobProcessorService
    // Don't await it so it runs in background
    this.jobProcessorService.processJobAsync(
      jobId.toString(),
      userId,
      dto.inputImageUrl,
      dto.prompt,
    );

    return job;
  }

  async getJobById(userId: string, jobId: string): Promise<Job> {
    const job = await this.jobModel.findOne({
      _id: new Types.ObjectId(jobId),
      userId: new Types.ObjectId(userId),
    }).exec();

    if (!job) {
      throw new NotFoundException('Tác vụ không tồn tại');
    }

    return job;
  }
}
