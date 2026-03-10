import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RefundsController } from './refunds.controller';
import { RefundsService } from './refunds.service';
import { Refund, RefundSchema } from './refund.schema';
import { Transaction, TransactionSchema } from '../transactions/transaction.schema';
import { TransactionEvent, TransactionEventSchema } from '../transactions/transaction-event.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Refund.name, schema: RefundSchema },
            { name: Transaction.name, schema: TransactionSchema },
            { name: TransactionEvent.name, schema: TransactionEventSchema },
        ]),
    ],
    controllers: [RefundsController],
    providers: [RefundsService],
})
export class RefundsModule { }