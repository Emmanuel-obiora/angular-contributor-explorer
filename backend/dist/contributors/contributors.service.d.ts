import { ConfigService } from '@nestjs/config';
import { Contributor } from './contributors.model';
export declare class ContributorsService {
    private readonly config;
    private cache;
    private readonly CACHE_TTL_MS;
    constructor(config: ConfigService);
    private getHeaders;
    private fetchUserProfile;
    getAll(): Promise<Contributor[]>;
    getTopThree(): Promise<Contributor[]>;
    getById(id: number): Promise<Contributor>;
}
