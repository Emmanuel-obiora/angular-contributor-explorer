import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ContributorsService } from './contributors.service';
import { Contributor } from './contributors.model';
import { ContributorActivity } from '../repository/repository.model';

@Controller('contributors')
export class ContributorsController {
  constructor(private readonly contributorsService: ContributorsService) {}

  @Get()
  getAllContributors(): Promise<Contributor[]> {
    return this.contributorsService.getAll();
  }

  @Get('top')
  getTopThreeContributors(): Promise<Contributor[]> {
    return this.contributorsService.getTopThree();
  }

  @Get(':id')
  getContributorById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Contributor & { activity: ContributorActivity }> {
    return this.contributorsService.getById(id);
  }
}
