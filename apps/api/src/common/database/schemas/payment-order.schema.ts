import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';

export type PaymentOrderDocument = PaymentOrder & Document;

@Schema({ timestamps: true, collection: 'payment_orders' })
export class PaymentOrder {
  @Prop({ required: true, unique: true, index: true })
  orderCode!: number; // Safe integer for PayOS

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Plan', required: true })
  planId!: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  amount!: number; // Payment amount in VND

  @Prop({ required: true, enum: ['pending', 'completed', 'cancelled'], default: 'pending' })
  status!: 'pending' | 'completed' | 'cancelled';
}

export const PaymentOrderSchema = SchemaFactory.createForClass(PaymentOrder);
