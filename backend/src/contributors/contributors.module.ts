import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ContributorsController } from './contributors.controller';
import { ContributorsService } from './contributors.service';

@Module({
    imports: [ConfigModule.forRoot({ isGlobal: true })],
    controllers: [ContributorsController],
    providers: [ContributorsService]
})
export class ContributorsModule {}