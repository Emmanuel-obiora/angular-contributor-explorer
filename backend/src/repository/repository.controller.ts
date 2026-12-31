import { Controller, Get, Param } from '@nestjs/common';

import { RepositoryDetails } from './repository.model';
import { RepositoryService } from './repository.service';

@Controller('repos')
export class RepositoryController {
    constructor (private readonly repositoryService: RepositoryService){}
    
    @Get('repos/:owner/:repo')
    getRepositoryDetails(
        @Param('owner') owner: string,
        @Param('repo') repo: string,
    ): Promise<RepositoryDetails> {
        return this.repositoryService.getRepositoryDetails(owner, repo);
    }

}
