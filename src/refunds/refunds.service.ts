import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Refund, RefundDocument } from './refund.schema';
import { Transaction, TransactionDocument, TransactionStatus } from '../transactions/transaction.schema';
import { TransactionEvent, TransactionEventDocument } from '../transactions/transaction-event.schema';
import { CreateRefundDto } from './refund.dto';

@Injectable()
export class RefundsService {
    constructor(
        @InjectModel(Refund.name) private refundModel: Model<RefundDocument>,
        @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
        @InjectModel(TransactionEvent.name) private transactionEventModel: Model<TransactionEventDocument>,
    ) { }

    async createRefund(merchantId: string, createRefundDto: CreateRefundDto) {
        const { transactionId, amount, reason } = createRefundDto;

        const transaction = await this.transactionModel.findOne({
            _id: new Types.ObjectId(transactionId),
            merchantId: new Types.ObjectId(merchantId),
        });

        if (!transaction) {
            throw new NotFoundException('Transaction not found');
        }

        if (transaction.status !== TransactionStatus.SUCCESSFUL) {
            throw new BadRequestException('Only successful transactions are eligible for refund');
        }

        const existingRefund = await this.refundModel.findOne({
            transactionId: new Types.ObjectId(transactionId),
        });

        if (existingRefund) {
            throw new BadRequestException('A refund has already been raised for this transaction');
        }

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        if (transaction.transactionDate < thirtyDaysAgo) {
            throw new BadRequestException('Refund window has expired. Refunds must be raised within 30 days of the transaction');
        }

        if (amount > transaction.amount) {
            throw new BadRequestException(`Refund amount cannot exceed the original transaction amount of ${transaction.amount}`);
        }

        const refund = await this.refundModel.create({
            transactionId: new Types.ObjectId(transactionId),
            merchantId: new Types.ObjectId(merchantId),
            amount,
            reason,
        });

        await this.transactionModel.findByIdAndUpdate(transactionId, {
            status: TransactionStatus.REFUNDED,
        });

        await this.transactionEventModel.create({
            transactionId: new Types.ObjectId(transactionId),
            status: TransactionStatus.REFUNDED,
            description: `Refund of ${amount} initiated. Reason: ${reason}`,
            timestamp: new Date(),
        });

        return refund;
    }
}