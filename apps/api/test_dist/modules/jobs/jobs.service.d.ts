import type { Model } from 'mongoose';
import type { JobDocument } from '../../common/database/schemas/job.schema';
import { Job } from '../../common/database/schemas/job.schema';
import type { CreateJobDto } from './dtos/job.dtos';
import type { CreditsService } from '../credits/credits.service';
export declare class JobsService {
    private readonly jobModel;
    private readonly creditsService;
    constructor(jobModel: Model<JobDocument>, creditsService: CreditsService);
    createJob(userId: string, dto: CreateJobDto): Promise<Job>;
    getJobById(userId: string, jobId: string): Promise<Job>;
    /**
     * Helper to run mock AI processing steps asynchronously.
     */
    private runMockAiWorker;
}
//# sourceMappingURL=jobs.service.d.ts.map