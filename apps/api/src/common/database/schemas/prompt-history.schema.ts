import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document} from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';

export type PromptHistoryDocument = PromptHistory & Document;

@Schema({ timestamps: true, collection: 'prompt_history' })
export class PromptHistory {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  prompt!: string;

  @Prop()
  enhancedPrompt?: string;

  @Prop()
  presetType?: string;
}

export const PromptHistorySchema = SchemaFactory.createForClass(PromptHistory);
