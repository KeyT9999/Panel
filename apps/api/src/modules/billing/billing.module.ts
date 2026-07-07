import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { User, UserSchema } from '../../common/database/schemas/user.schema';
import { Plan, PlanSchema } from '../../common/database/schemas/plan.schema';
import { CreditTransaction, CreditTransactionSchema } from '../../common/database/schemas/credit-transaction.schema';
import { PaymentOrder, PaymentOrderSchema } from '../../common/database/schemas/payment-order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Plan.name, schema: PlanSchema },
      { name: CreditTransaction.name, schema: CreditTransactionSchema },
      { name: PaymentOrder.name, schema: PaymentOrderSchema },
    ]),
  ],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}

