import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document} from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';

export type ApiUsageLogDocument = ApiUsageLog & Document;

@Schema({ timestamps: true, collection: 'api_usage_logs' })
export class ApiUsageLog {
  @Prop({ required: true })
  provider!: string;

  @Prop({ required: true })
  model!: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Job', required: true })
  jobId!: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  estimatedCost!: number;

  @Prop({ required: true })
  status!: string;
}

export const ApiUsageLogSchema = SchemaFactory.createForClass(ApiUsageLog);
