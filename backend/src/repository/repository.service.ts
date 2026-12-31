import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ContributorActivity } from './repository.model';

@Injectable()
export class RepositoryService {
  constructor(private readonly config: ConfigService) {}

  private activityCache = new Map<
    string,
    { data: ContributorActivity; expiresAt: number }
  >();
  private readonly CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

  private getHeaders(): Record<string, string> {
    const token = this.config.get<string>('GITHUB_TOKEN');
    return {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'angular-contributor-explorer',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private parseConventionalCommit(rawMessage: string): {
    type: string;
    scope: string;
    summary: string;
  } {
    const firstLine = (rawMessage ?? '').split('\n')[0].trim();
    // Matches Angular's commit format: "feat(router): add view transitions"
    const match = firstLine.match(/^([a-z]+)(?:\(([^)]+)\))?:\s*(.+)$/i);

    if (match) {
      return {
        type: match[1].toLowerCase(),
        scope: match[2]?.trim().toLowerCase() || 'general',
        summary: match[3],
      };
    }

    return {
      type: 'other',
      scope: 'general',
      summary: firstLine,
    };
  }

  private async fetchRepoCommitCount(
    repoFullName: string,
    login: string,
  ): Promise<number> {
    const api = this.config.get<string>('GITHUB_API_BASE_URL');
    const query = encodeURIComponent(`repo:${repoFullName} author:${login}`);
    const url = `${api}/search/commits?q=${query}&per_page=1`;
    const res = await fetch(
      url,
      { headers: this.getHeaders() },
    );

    if (!res.ok) return 0;

    const data = await res.json();
    return data.total_count ?? 0;
  }

  async getContributorActivity(login: string): Promise<ContributorActivity> {
    const cacheKey = login.toLowerCase();
    const cached = this.activityCache.get(cacheKey);

    // 1. Return cached activity if still fresh
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }

    const api = this.config.get<string>('GITHUB_API_BASE_URL');
    const query = encodeURIComponent(`org:angular author:${login}`);
    const url = `${api}/search/commits?q=${query}&sort=author-date&order=desc&per_page=100`;
    const res = await fetch(url, { headers: this.getHeaders() });

    if (!res.ok) {
      console.warn(`Commit search failed for ${login}: HTTP ${res.status}`);
      return {
        repositoriesContributedTo: [],
        componentsAndPackages: [],
        featuresAndCommits: [],
      };
    }

    const payload = await res.json();
    const items = (payload.items ?? []) as any[];
    // console.log(`Showing 1 of ${items.length}:`, items.slice(0, 1));


    const repoMap = new Map<
      string,
      {
        name: string;
        fullName: string;
        htmlUrl: string;
        recentCommitsCount: number;
        totalCommitsCount: number;
      }
    >();
    const scopeMap = new Map<string, number>();

    const rawCommits = items.map((item) => {
      const repoName = item.repository?.name ?? 'angular';
      const fullName = item.repository?.full_name ?? `angular/${repoName}`;
      const repoUrl =
        item.repository?.html_url ?? `https://github.com/${fullName}`;

      // 1. Track repositories contributed to
      const existingRepo = repoMap.get(fullName);
      if (existingRepo) {
        existingRepo.recentCommitsCount += 1;
      } else {
        repoMap.set(fullName, {
          name: repoName,
          fullName,
          htmlUrl: repoUrl,
          recentCommitsCount: 1,
          totalCommitsCount: 0,
        });
      }

      // 2. Parse Angular Conventional Commit for component/package & feature info
      const parsed = this.parseConventionalCommit(item.commit?.message ?? '');

      if (parsed.scope !== 'general') {
        scopeMap.set(parsed.scope, (scopeMap.get(parsed.scope) ?? 0) + 1);
      }

      return {
        sha: item.sha?.slice(0, 7) ?? '',
        type: parsed.type,
        scope: parsed.scope,
        summary: parsed.summary,
        repo: repoName,
        fullName,
        date: item.commit?.author?.date ?? '',
        url: item.html_url,
        repoTotalContributions: 0,
      };
    });

    // 2. Fetch true all-time commit counts for each repository in parallel
    await Promise.all(
      Array.from(repoMap.values()).map(async (repo) => {
        const total = await this.fetchRepoCommitCount(repo.fullName, login);
        // Fallback to recentCommitsCount if search API rate limit hits
        repo.totalCommitsCount = total || repo.recentCommitsCount;
      }),
    );

    // 3. Attach the repo's total contribution count onto each commit item cleanly
    const featuresAndCommits = rawCommits.map(({ fullName, ...commit }) => ({
      ...commit,
      repoTotalContributions: repoMap.get(fullName)?.totalCommitsCount ?? 0,
    })).sort((a, b) => b.repoTotalContributions - a.repoTotalContributions,);

    // Sort repositories and components by highest activity
    const repositoriesContributedTo = Array.from(repoMap.values()).sort(
      (a, b) => b.totalCommitsCount - a.totalCommitsCount,
    );

    const componentsAndPackages = Array.from(scopeMap.entries())
      .map(([scope, count]) => ({ scope, count }))
      .sort((a, b) => b.count - a.count);

    // 2. Save to cache for 1 hour (cap map size at 200 users to keep memory low)
    if (this.activityCache.size >= 200) {
      const oldestKey = this.activityCache.keys().next().value;
      if (oldestKey) this.activityCache.delete(oldestKey);
    }

    this.activityCache.set(cacheKey, {
      data: {
        repositoriesContributedTo,
        componentsAndPackages,
        featuresAndCommits,
      },
      expiresAt: Date.now() + this.CACHE_TTL_MS,
    });

    return {
      repositoriesContributedTo,
      componentsAndPackages,
      featuresAndCommits,
    };
  }
}
