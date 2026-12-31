import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { RepositoryService } from './repository.service';
import { RepositoryController } from './repository.controller';

@Module({
    imports: [ConfigModule.forRoot({ isGlobal: true })],
    controllers: [RepositoryController],
    providers: [RepositoryService],
    exports: [RepositoryService]
})
export class RepositoryModule {}
