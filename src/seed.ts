import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { Merchant, MerchantDocument } from './merchants/merchant.schema';
import { Transaction, TransactionDocument, TransactionStatus } from './transactions/transaction.schema';
import { TransactionEvent, TransactionEventDocument } from './transactions/transaction-event.schema';

async function seed() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const merchantModel = app.get<Model<MerchantDocument>>(getModelToken(Merchant.name));
    const transactionModel = app.get<Model<TransactionDocument>>(getModelToken(Transaction.name));
    const transactionEventModel = app.get<Model<TransactionEventDocument>>(getModelToken(TransactionEvent.name));

    await merchantModel.deleteMany({});
    await transactionModel.deleteMany({});
    await transactionEventModel.deleteMany({});

    console.log('Cleared existing data');

    const hashedPassword = await bcrypt.hash('Test@1234', 10);

    const merchants = await merchantModel.insertMany([
        { email: 'merchant1@test.com', password: hashedPassword, businessName: 'TechStore Pro' },
        { email: 'merchant2@test.com', password: hashedPassword, businessName: 'Fashion Hub' },
        { email: 'merchant3@test.com', password: hashedPassword, businessName: 'Food Express' },
    ]);

    console.log('Created merchants');

    const statuses: TransactionStatus[] = [
        TransactionStatus.SUCCESSFUL,
        TransactionStatus.SUCCESSFUL,
        TransactionStatus.SUCCESSFUL,
        TransactionStatus.PENDING,
        TransactionStatus.FAILED,
        TransactionStatus.REFUNDED,
    ];

    const customers = [
        { name: 'John Doe', email: 'john@example.com' },
        { name: 'Jane Smith', email: 'jane@example.com' },
        { name: 'Bob Johnson', email: 'bob@example.com' },
        { name: 'Alice Brown', email: 'alice@example.com' },
        { name: 'Charlie Wilson', email: 'charlie@example.com' },
    ];

    const descriptions = [
        'Product purchase',
        'Service payment',
        'Subscription renewal',
        'Order payment',
        'Invoice settlement',
    ];

    interface TransactionData {
        transactionId: string;
        merchantId: Types.ObjectId;
        amount: number;
        status: TransactionStatus;
        customerName: string;
        customerEmail: string;
        description: string;
        transactionDate: Date;
    }

    interface EventData {
        transactionId: Types.ObjectId | null;
        status: string;
        description: string;
        timestamp: Date;
        __index: number;
    }

    const transactions: TransactionData[] = [];
    const events: EventData[] = [];

    for (let i = 0; i < 600; i++) {
        const merchant = merchants[i % merchants.length];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const description = descriptions[Math.floor(Math.random() * descriptions.length)];
        const amount = parseFloat((Math.random() * 9900 + 100).toFixed(2));

        const daysAgo = Math.floor(Math.random() * 60);
        const transactionDate = new Date();
        transactionDate.setDate(transactionDate.getDate() - daysAgo);

        const transactionId = `TXN${Date.now()}${i}`;

        transactions.push({
            transactionId,
            merchantId: merchant._id as Types.ObjectId,
            amount,
            status,
            customerName: customer.name,
            customerEmail: customer.email,
            description,
            transactionDate,
        });

        const baseTime = new Date(transactionDate);

        events.push({
            transactionId: null,
            status: 'Initiated',
            description: 'Transaction initiated',
            timestamp: baseTime,
            __index: i,
        });

        if (status !== TransactionStatus.PENDING) {
            const processingTime = new Date(baseTime);
            processingTime.setMinutes(processingTime.getMinutes() + 2);
            events.push({
                transactionId: null,
                status: 'Processing',
                description: 'Transaction is being processed',
                timestamp: processingTime,
                __index: i,
            });
        }

        const finalTime = new Date(baseTime);
        finalTime.setMinutes(finalTime.getMinutes() + 5);
        events.push({
            transactionId: null,
            status,
            description: `Transaction ${status.toLowerCase()}`,
            timestamp: finalTime,
            __index: i,
        });
    }

    const insertedTransactions = await transactionModel.insertMany(transactions);
    console.log(`Created ${insertedTransactions.length} transactions`);

    const finalEvents = events.map((event) => ({
        transactionId: insertedTransactions[event.__index]._id as Types.ObjectId,
        status: event.status,
        description: event.description,
        timestamp: event.timestamp,
    }));

    await transactionEventModel.insertMany(finalEvents);
    console.log(`Created ${finalEvents.length} transaction events`);

    console.log('Seed complete');
    await app.close();
}

seed().catch((err) => {
    console.error(err);
    process.exit(1);
});