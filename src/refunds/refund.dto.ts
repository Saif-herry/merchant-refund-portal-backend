import { IsNotEmpty, IsNumber, IsString, Min, Max } from 'class-validator';

export class CreateRefundDto {
    @IsNotEmpty()
    @IsString()
    transactionId: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0.01)
    amount: number;

    @IsNotEmpty()
    @IsString()
    reason: string;
}