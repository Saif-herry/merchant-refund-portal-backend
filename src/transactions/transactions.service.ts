import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from './transaction.schema';
import { TransactionEvent, TransactionEventDocument } from './transaction-event.schema';
import { GetTransactionsDto } from './transaction.dto';

@Injectable()
export class TransactionsService {
    constructor(
        @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
        @InjectModel(TransactionEvent.name) private transactionEventModel: Model<TransactionEventDocument>,
    ) { }

    async getTransactions(merchantId: string, query: GetTransactionsDto) {
        const page = parseInt(query.page || '1');
        const limit = parseInt(query.limit || '10');
        const skip = (page - 1) * limit;

        const filter: any = { merchantId: new Types.ObjectId(merchantId) };

        if (query.status) {
            filter.status = query.status;
        }

        if (query.search) {
            filter.transactionId = { $regex: query.search, $options: 'i' };
        }

        if (query.fromDate || query.toDate) {
            filter.transactionDate = {};
            if (query.fromDate) {
                filter.transactionDate.$gte = new Date(query.fromDate);
            }
            if (query.toDate) {
                filter.transactionDate.$lte = new Date(query.toDate);
            }
        }

        const [transactions, total] = await Promise.all([
            this.transactionModel
                .find(filter)
                .sort({ transactionDate: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            this.transactionModel.countDocuments(filter),
        ]);

        return {
            data: transactions,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async getTransactionById(transactionId: string, merchantId: string) {
        const transaction = await this.transactionModel
            .findOne({
                _id: new Types.ObjectId(transactionId),
                merchantId: new Types.ObjectId(merchantId),
            })
            .lean();

        if (!transaction) {
            throw new NotFoundException('Transaction not found');
        }

        const timeline = await this.transactionEventModel
            .find({ transactionId: new Types.ObjectId(transactionId) })
            .sort({ timestamp: 1 })
            .lean();

        return { ...transaction, timeline };
    }
}