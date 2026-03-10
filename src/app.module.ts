import { Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule, MongooseModuleOptions } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AuthModule } from './auth/auth.module';
import { TransactionsModule } from './transactions/transactions.module';
import { RefundsModule } from './refunds/refunds.module';

let mongoMemoryServer: MongoMemoryServer | undefined;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService): Promise<MongooseModuleOptions> => {
        const mongoDbUri = configService.get<string>('MONGODB_URI');
        const useInMemoryDb = configService.get<string>('USE_IN_MEMORY_DB') === 'true' || !mongoDbUri;

        if (!useInMemoryDb) {
          return { uri: mongoDbUri };
        }

        mongoMemoryServer ??= await MongoMemoryServer.create();
        return { uri: mongoMemoryServer.getUri() };
      },
    }),
    AuthModule,
    TransactionsModule,
    RefundsModule,
  ],
})
export class AppModule implements OnApplicationShutdown {
  async onApplicationShutdown() {
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
      mongoMemoryServer = undefined;
    }
  }
}
