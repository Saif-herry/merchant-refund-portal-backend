import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RefundDocument = Refund & Document;

export enum RefundStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
}

@Schema({ timestamps: true })
export class Refund {
    @Prop({ type: Types.ObjectId, ref: 'Transaction', required: true, unique: true })
    transactionId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Merchant', required: true })
    merchantId: Types.ObjectId;

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true })
    reason: string;

    @Prop({ required: true, enum: RefundStatus, default: RefundStatus.PENDING })
    status: RefundStatus;
}

export const RefundSchema = SchemaFactory.createForClass(Refund);

RefundSchema.index({ merchantId: 1 });