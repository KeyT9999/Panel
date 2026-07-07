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
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const job_schema_1 = require("../../common/database/schemas/job.schema");
const shared_1 = require("@panel/shared");
let JobsService = class JobsService {
    jobModel;
    creditsService;
    constructor(jobModel, creditsService) {
        this.jobModel = jobModel;
        this.creditsService = creditsService;
    }
    async createJob(userId, dto) {
        // 1. Determine cost
        const cost = shared_1.CREDIT_COSTS[dto.type] || 2;
        // 2. Create job in pending state
        const jobId = new mongoose_2.Types.ObjectId();
        const job = new this.jobModel({
            _id: jobId,
            userId: new mongoose_2.Types.ObjectId(userId),
            type: dto.type,
            status: 'pending',
            model: dto.model,
            prompt: dto.prompt,
            creditCost: cost,
        });
        // 3. Deduct credits first (ledger transaction)
        // Ledger deduction is negative
        await this.creditsService.transact(userId, -cost, 'usage', `Tạo tác vụ AI: ${dto.type} với model ${dto.model}`, jobId.toString());
        // Save job status
        await job.save();
        // 4. Simulate async execution (Mock AI worker process)
        this.runMockAiWorker(jobId.toString());
        return job;
    }
    async getJobById(userId, jobId) {
        const job = await this.jobModel.findOne({
            _id: new mongoose_2.Types.ObjectId(jobId),
            userId: new mongoose_2.Types.ObjectId(userId),
        }).exec();
        if (!job) {
            throw new common_1.NotFoundException('Tác vụ không tồn tại');
        }
        return job;
    }
    /**
     * Helper to run mock AI processing steps asynchronously.
     */
    runMockAiWorker(jobId) {
        // Transition: pending -> processing (after 1.5s) -> completed (after 5s total)
        setTimeout(async () => {
            try {
                await this.jobModel.findByIdAndUpdate(jobId, { status: 'processing' }).exec();
            }
            catch (_err) {
                // Log or handle error silently in background task
            }
            setTimeout(async () => {
                try {
                    await this.jobModel.findByIdAndUpdate(jobId, {
                        status: 'completed',
                        outputImageUrl: 'https://placehold.co/600x400/png?text=AI+Output+Image+Placeholder',
                        completedAt: new Date(),
                    }).exec();
                }
                catch (_err) {
                    // Log or handle error
                }
            }, 3500);
        }, 1500);
    }
};
exports.JobsService = JobsService;
exports.JobsService = JobsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(job_schema_1.Job.name)),
    __metadata("design:paramtypes", [Function, Function])
], JobsService);
//# sourceMappingURL=jobs.service.js.map