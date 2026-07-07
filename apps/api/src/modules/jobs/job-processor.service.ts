import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model} from 'mongoose';
import type { JobDocument } from '../../common/database/schemas/job.schema';
import { Job } from '../../common/database/schemas/job.schema';
import { AiService } from '../ai/ai.service';

@Injectable()
export class JobProcessorService {
  constructor(
    @InjectModel(Job.name) private readonly jobModel: Model<JobDocument>,
    private readonly aiService: AiService,
  ) {}

  /**
   * Processes a job asynchronously using the AI Gateway.
   * Handles transitions: pending -> processing -> completed/failed.
   */
  async processJobAsync(
    jobId: string,
    _userId: string,
    inputImageUrl?: string,
    prompt?: string,
  ): Promise<void> {
    // 1. Wait a moment to simulate network queue delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      // 2. Transition status to 'processing'
      await this.jobModel.findByIdAndUpdate(jobId, { status: 'processing' }).exec();

      // 3. Fake another processing delay (simulated inside provider, but we could add more if needed)
      // Call AI Service based on job type
      const job = await this.jobModel.findById(jobId).exec();
      if (!job) return;

      let result;
      if (job.type === 'edit-image') {
        result = await this.aiService.editImage({
          imageUrl: inputImageUrl || '',
          prompt: prompt || '',
        });
      } else if (job.type === 'generate-image') {
        result = await this.aiService.generateImage({
          prompt: prompt || '',
        });
      } else if (job.type === 'upscale') {
        result = await this.aiService.upscale({
          imageUrl: inputImageUrl || '',
          scale: '2x',
        });
      } else if (job.type === 'remove-background') {
        result = await this.aiService.removeBackground({
          imageUrl: inputImageUrl || '',
        });
      } else {
        throw new Error(`Loại tác vụ không hỗ trợ: ${job.type}`);
      }

      if (result.success && result.outputImageUrl) {
        // 4. Update status to 'completed' with outputImageUrl
        await this.jobModel.findByIdAndUpdate(jobId, {
          status: 'completed',
          outputImageUrl: result.outputImageUrl,
          completedAt: new Date(),
        }).exec();
      } else {
        throw new Error(result.error || 'Xử lý AI thất bại không rõ nguyên nhân');
      }
    } catch (err: any) {
      // 5. Update status to 'failed' with error message
      await this.jobModel.findByIdAndUpdate(jobId, {
        status: 'failed',
        errorMessage: err.message || 'Lỗi hệ thống trong quá trình xử lý tác vụ',
        completedAt: new Date(),
      }).exec();
    }
  }
}
