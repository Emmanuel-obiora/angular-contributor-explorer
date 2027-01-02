import {
  Injectable,
  NotFoundException,
  BadGatewayException,
  ServiceUnavailableException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

import { Contributor } from './contributors.model';
import { ContributorActivity } from '../repository/repository.model';
import { RepositoryService } from '../repository/repository.service';

@Injectable()
export class ContributorsService {

  constructor(
    private readonly config: ConfigService,
    @Inject(forwardRef(() => RepositoryService))
    private readonly repositoryService: RepositoryService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  private getHeaders(): Record<string, string> {
    const token = this.config.get<string>('GITHUB_TOKEN');
    return {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'angular-contributor-explorer',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  // Enriches a single contributor with name, followers, repos, and gists
  async fetchUserProfile(login: string): Promise<{
    name: string | null;
    followers: number;
    public_repos: number;
    public_gists: number;
    bio: string | null;
    company: string | null;
    location: string | null;
    created_at: string | null;
  }> {
    const res = await fetch(`https://api.github.com/users/${login}`, {
      headers: this.getHeaders(),
    });

    if (!res.ok) {
        console.warn(`Failed to fetch profile for ${login}: HTTP ${res.status}`);
        return { name: null, followers: 0, public_repos: 0, public_gists: 0, bio: null, company: null, location: null, created_at: null };
    }

    const profile = await res.json();
    return {
      name: profile.name ?? null,
      followers: profile.followers ?? 0,
      public_repos: profile.public_repos ?? 0,
      public_gists: profile.public_gists ?? 0,
      bio: profile.bio ?? null,
      company: profile.company ?? null,
      location: profile.location ?? null,
      created_at: profile.created_at ?? null
    };
  }

  async saveData(key: string, data: Contributor[], ttl: number) {
    await this.cacheManager.set(key, data, ttl);
  }

  async readData(key: string) {
    const cached = await this.cacheManager.get<Contributor>(key);

    if (cached !== undefined && cached !== null) {
      return cached;
    }
  }

  // 1. GET ALL CONTRIBUTORS (with name, followers, repos, gists + statutory fields)
  async getAll(): Promise<Contributor[]> {
    // Return cached list if still valid
    this.readData('contributors');

    const rawUsers: any[] = [];

    for (let page = 1; page <= 30; page++) {
      const res = await fetch(
        `https://api.github.com/repos/angular/angular/contributors?per_page=100&page=${page}`,
        { headers: this.getHeaders() },
      );

      if (res.status === 403 || res.status === 429) {
        throw new ServiceUnavailableException('GitHub rate limit reached');
      }
      if (!res.ok) {
        throw new BadGatewayException(`GitHub responded with ${res.status}`);
      }

      const batch = (await res.json()) as any[];
      rawUsers.push(...batch);
      if (batch.length < 100) break;
    }

    // Drop bots (including angular-robot which GitHub classifies as type: 'User')
    // const humanContributors = rawUsers.filter(
    //   (c) => c.type === 'User' && c.login !== 'angular-robot',
    // );

    // Enrich contributors in batches of 15 to respect GitHub secondary rate limits
    const enriched: Contributor[] = [];
    const batchSize = 15;

    for (let i = 0; i < rawUsers.length; i += batchSize) {
      const slice = rawUsers.slice(i, i + batchSize);

      const batchResults = await Promise.all(
        slice.map(async (item) => {
          const profile = await this.fetchUserProfile(item.login);
          return {
            id: item.id,
            login: item.login,
            name: profile.name,
            avatar_url: item.avatar_url,
            html_url: item.html_url,
            contributions: item.contributions,
            type: item.type,
            followers: profile.followers,
            public_repos: profile.public_repos,
            public_gists: profile.public_gists,
            bio: profile.bio,
            company: profile.company,
            location: profile.location,
            created_at: profile.created_at
          };
        }),
      );

      enriched.push(...batchResults);
    }

    // Ensure sorted by contributions descending
    enriched.sort((a, b) => b.contributions - a.contributions);

    this.saveData('contributors', enriched, 60000)

    return enriched;
  }

  // 2. GET TOP 3 CONTRIBUTORS
  async getTopThree(): Promise<Contributor[]> {
    const all = await this.getAll();
    return all.slice(0, 3);
  }

  // 3. GET CONTRIBUTOR BY ID
  async getById(id: number): Promise<Contributor & { activity: ContributorActivity }> {
    const data = await this.getAll();
    const contributor = data.find((c) => c.id === id);

    if (!contributor) {
      throw new NotFoundException(`Contributor with ID ${id} not found`);
    }

    const activity = await this.repositoryService.getContributorActivity(contributor.login);

    return {
      ...contributor,
      activity,
    };
  }
}
