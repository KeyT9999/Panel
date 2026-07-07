import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document} from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({ required: true })
  name!: string;

  @Prop()
  avatar?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Plan' })
  planId?: MongooseSchema.Types.ObjectId;

  @Prop({ default: 10 }) // Default 10 free credits upon registration
  creditBalance!: number;

  @Prop({ required: true, enum: ['user', 'admin'], default: 'user' })
  role!: 'user' | 'admin';

  @Prop({ default: true })
  isActive!: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
