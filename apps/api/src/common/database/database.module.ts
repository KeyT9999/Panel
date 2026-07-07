import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { Plan, PlanSchema } from './schemas/plan.schema';
import { CreditTransaction, CreditTransactionSchema } from './schemas/credit-transaction.schema';
import { Job, JobSchema } from './schemas/job.schema';
import { PromptHistory, PromptHistorySchema } from './schemas/prompt-history.schema';
import { Preset, PresetSchema } from './schemas/preset.schema';
import { ApiUsageLog, ApiUsageLogSchema } from './schemas/api-usage-log.schema';

/**
 * Global database module.
 *
 * Registers all Mongoose schemas so they are available
 * for injection in any feature module via @InjectModel().
 */
@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Plan.name, schema: PlanSchema },
      { name: CreditTransaction.name, schema: CreditTransactionSchema },
      { name: Job.name, schema: JobSchema },
      { name: PromptHistory.name, schema: PromptHistorySchema },
      { name: Preset.name, schema: PresetSchema },
      { name: ApiUsageLog.name, schema: ApiUsageLogSchema },
    ]),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
