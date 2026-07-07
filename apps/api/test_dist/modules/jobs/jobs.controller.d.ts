import type { JobsService } from './jobs.service';
import type { CreateJobDto } from './dtos/job.dtos';
export declare class JobsController {
    private readonly jobsService;
    constructor(jobsService: JobsService);
    createJob(user: {
        userId: string;
    }, dto: CreateJobDto): Promise<{
        message: string;
        jobId: any;
        status: "pending" | "processing" | "completed" | "failed";
        cost: number;
    }>;
    getJob(user: {
        userId: string;
    }, id: string): Promise<{
        job: import("../../common/database/schemas").Job;
    }>;
}
//# sourceMappingURL=jobs.controller.d.ts.map