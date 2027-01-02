import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ContributorsController } from './contributors.controller';
import { ContributorsService } from './contributors.service';
import { RepositoryModule } from '../repository/repository.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        forwardRef(() => RepositoryModule),
    ],
    controllers: [ContributorsController],
    providers: [ContributorsService],
    exports: [ContributorsService]
})
export class ContributorsModule {}