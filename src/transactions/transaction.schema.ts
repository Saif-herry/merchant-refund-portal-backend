import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TransactionDocument = Transaction & Document;

export enum TransactionStatus {
    PENDING = 'Pending',
    SUCCESSFUL = 'Successful',
    FAILED = 'Failed',
    REFUNDED = 'Refunded',
}

@Schema({ timestamps: true })
export class Transaction {
    @Prop({ required: true, unique: true })
    transactionId: string;

    @Prop({ type: Types.ObjectId, ref: 'Merchant', required: true })
    merchantId: Types.ObjectId;

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true, enum: TransactionStatus })
    status: TransactionStatus;

    @Prop({ required: true })
    customerName: string;

    @Prop({ required: true })
    customerEmail: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    transactionDate: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

TransactionSchema.index({ merchantId: 1, transactionDate: -1 });
TransactionSchema.index({ status: 1 });