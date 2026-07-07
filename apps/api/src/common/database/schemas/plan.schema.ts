import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';

export type PlanDocument = Plan & Document;

@Schema({ timestamps: true, collection: 'plans' })
export class Plan {
  @Prop({ required: true, unique: true })
  name!: string; // e.g., 'Free', 'Pro', 'Studio', 'Enterprise'

  @Prop({ required: true })
  monthlyCredit!: number;

  @Prop({ required: true })
  price!: number; // Price in cents/cents-equivalent

  @Prop({ type: Object, default: {} })
  features!: Record<string, unknown>;
}

export const PlanSchema = SchemaFactory.createForClass(Plan);
