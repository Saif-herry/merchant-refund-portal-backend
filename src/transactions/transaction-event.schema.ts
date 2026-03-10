import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TransactionEventDocument = TransactionEvent & Document;

@Schema({ timestamps: true })
export class TransactionEvent {
    @Prop({ type: Types.ObjectId, ref: 'Transaction', required: true })
    transactionId: Types.ObjectId;

    @Prop({ required: true })
    status: string;

    @Prop({ required: true })
    description: string;

    @Prop({ required: true })
    timestamp: Date;
}

export const TransactionEventSchema = SchemaFactory.createForClass(TransactionEvent);

TransactionEventSchema.index({ transactionId: 1, timestamp: 1 });