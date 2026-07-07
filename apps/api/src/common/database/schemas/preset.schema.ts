import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';

export type PresetDocument = Preset & Document;

@Schema({ timestamps: true, collection: 'presets' })
export class Preset {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  category!: string;

  @Prop({ required: true })
  promptTemplate!: string;

  @Prop({ default: true })
  isActive!: boolean;
}

export const PresetSchema = SchemaFactory.createForClass(Preset);
