import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dtos/job.dtos';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('jobs')
@UseGuards(JwtAuthGuard)
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post('create')
  async createJob(
    @CurrentUser() user: { userId: string },
    @Body() dto: CreateJobDto,
  ) {
    const job = await this.jobsService.createJob(user.userId, dto);
    return {
      message: 'Đang xếp hàng tác vụ xử lý ảnh',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      jobId: (job as any)._id,
      status: job.status,
      cost: job.creditCost,
    };
  }

  @Get(':id')
  async getJob(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    const job = await this.jobsService.getJobById(user.userId, id);
    return { job };
  }
}
