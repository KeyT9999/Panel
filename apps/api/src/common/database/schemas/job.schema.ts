import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document} from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';

export type JobDocument = Job & Document;

@Schema({ timestamps: true, collection: 'jobs' })
export class Job {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, enum: ['edit-image', 'generate-image', 'upscale', 'remove-background', 'batch'] })
  type!: 'edit-image' | 'generate-image' | 'upscale' | 'remove-background' | 'batch';

  @Prop({ required: true, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' })
  status!: 'pending' | 'processing' | 'completed' | 'failed';

  @Prop({ required: true })
  model!: string; // e.g., 'openai', 'gemini', 'flux'

  @Prop({ required: true })
  prompt!: string;

  @Prop()
  enhancedPrompt?: string;

  @Prop()
  inputImageUrl?: string;

  @Prop()
  outputImageUrl?: string;

  @Prop({ type: [String], default: [] })
  referenceImageUrls?: string[];

  @Prop({ required: true })
  creditCost!: number;

  @Prop()
  errorMessage?: string;

  @Prop()
  completedAt?: Date;
}

export const JobSchema = SchemaFactory.createForClass(Job);
