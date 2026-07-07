import { Controller, Get, UseGuards } from '@nestjs/common';
import { CreditsService } from './credits.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('credits')
@UseGuards(JwtAuthGuard)
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get('balance')
  async getBalance(@CurrentUser() user: { userId: string }) {
    const balance = await this.creditsService.getBalance(user.userId);
    return { balance };
  }

  @Get('transactions')
  async getTransactions(@CurrentUser() user: { userId: string }) {
    const transactions = await this.creditsService.getTransactionHistory(user.userId);
    return { transactions };
  }
}
