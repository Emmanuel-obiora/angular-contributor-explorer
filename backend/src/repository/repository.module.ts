import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { RepositoryService } from './repository.service';
import { RepositoryController } from './repository.controller';
import { ContributorsModule } from '../contributors/contributors.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        forwardRef(() => ContributorsModule),
    ],
    controllers: [RepositoryController],
    providers: [RepositoryService],
    exports: [RepositoryService]
})
export class RepositoryModule {}
