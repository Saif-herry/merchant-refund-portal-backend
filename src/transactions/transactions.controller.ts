import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { GetTransactionsDto } from './transaction.dto';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
    constructor(private readonly transactionsService: TransactionsService) { }

    @Get()
    async getTransactions(@Request() req: any, @Query() query: GetTransactionsDto) {
        return this.transactionsService.getTransactions(req.user.id, query);
    }

    @Get(':id')
    async getTransactionById(@Request() req: any, @Param('id') id: string) {
        return this.transactionsService.getTransactionById(id, req.user.id);
    }
}