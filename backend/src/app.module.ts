import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { CacheModule } from '@nestjs/cache-manager';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ContributorsModule } from './contributors/contributors.module';
import { RepositoryModule } from './repository/repository.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    ContributorsModule,
    RepositoryModule,
    CacheModule.register({
      isGlobal: true, // Shares the exact same cache store across all modules/services
      ttl: 60000,     // Default TTL in milliseconds (60s)
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
