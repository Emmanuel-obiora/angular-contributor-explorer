import { ContributorsService } from './contributors.service';
import { Contributor } from './contributors.model';
export declare class ContributorsController {
    private readonly contributorsService;
    constructor(contributorsService: ContributorsService);
    getAllContributors(): Promise<Contributor[]>;
    getTopThreeContributors(): Promise<Contributor[]>;
    getContributorById(id: number): Promise<Contributor>;
}
