import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Merchant, MerchantDocument } from '../merchants/merchant.schema';
import { LoginDto } from './auth.dto';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(Merchant.name) private merchantModel: Model<MerchantDocument>,
        private jwtService: JwtService,
    ) { }

    async login(loginDto: LoginDto) {
        const { email, password } = loginDto;

        const merchant = await this.merchantModel.findOne({ email });
        if (!merchant) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(password, merchant.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const payload = { sub: merchant._id, email: merchant.email };
        const token = this.jwtService.sign(payload);

        return {
            token,
            merchant: {
                id: merchant._id,
                email: merchant.email,
                businessName: merchant.businessName,
            },
        };
    }
}