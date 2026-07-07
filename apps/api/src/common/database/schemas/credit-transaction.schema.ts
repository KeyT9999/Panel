import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document} from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';

export type CreditTransactionDocument = CreditTransaction & Document;

@Schema({ timestamps: true, collection: 'credit_transactions' })
export class CreditTransaction {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  amount!: number; // Positive for top-up, negative for usage

  @Prop({ required: true, enum: ['purchase', 'usage', 'refund', 'admin-adjust', 'monthly-reset'] })
  type!: 'purchase' | 'usage' | 'refund' | 'admin-adjust' | 'monthly-reset';

  @Prop({ required: true })
  reason!: string; // e.g., 'Completed Edit Image Job #123' or 'Stripe Package Purchase'

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Job' })
  jobId?: MongooseSchema.Types.ObjectId;
}

export const CreditTransactionSchema = SchemaFactory.createForClass(CreditTransaction);
// Add compound index for user + date for audit performance
CreditTransactionSchema.index({ userId: 1, createdAt: -1 });
