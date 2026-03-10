import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { RefundsService } from './refunds.service';
import { CreateRefundDto } from './refund.dto';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('refunds')
@UseGuards(JwtAuthGuard)
export class RefundsController {
    constructor(private readonly refundsService: RefundsService) { }

    @Post()
    async createRefund(@Request() req: any, @Body() createRefundDto: CreateRefundDto) {
        return this.refundsService.createRefund(req.user.id, createRefundDto);
    }
}