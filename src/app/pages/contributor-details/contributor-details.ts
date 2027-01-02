import { Component, inject, computed, signal } from '@angular/core';
import {
  LucideAngularModule,
  ArrowLeft,
  Users,
  BookOpen,
  FileCode,
  GitCommit,
  ExternalLink,
} from 'lucide-angular';
import { DecimalPipe, DatePipe, PercentPipe } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';

import { ExploreService } from '../explore/explore.service';
import { ContributionSegment } from './contribution-details.interface';
import { UserDetails } from '../explore/explore.model';

@Component({
  selector: 'app-contributor-details',
  imports: [LucideAngularModule, DecimalPipe, RouterLink, DatePipe, PercentPipe],
  templateUrl: './contributor-details.html',
  styleUrl: './contributor-details.scss',
})
export class ContributorDetails {
  private readonly exploreService = inject(ExploreService);
  private readonly route = inject(ActivatedRoute);
  private paramMap = toSignal(this.route.paramMap);

  clickedSummaryCard = signal<string | null>('');

  cardTitle = 'Where the work goes - All Commits';
  routeParam = this.paramMap()?.get('id') ?? '';
  currentUrl = this.routeParam;

  readonly ArrowLeftIcon = ArrowLeft;
  readonly UsersIcon = Users;
  readonly BookOpenIcon = BookOpen;
  readonly FileCodeIcon = FileCode;
  readonly GitCommitIcon = GitCommit;
  readonly ExternalLinkIcon = ExternalLink;


  selectedContributor = toSignal<UserDetails | null>(
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      switchMap(id => this.exploreService.getContributorById(id)),
      catchError(() => of(null))
    ),
    { initialValue: null }
  );

   // Interactive filter signals for the commits & features list
  selectedCommitType = signal<'ALL' | 'feat' | 'fix' | 'perf'>('ALL');
  selectedScope = signal<string | null>(null);

  // Derived filtered commits list
  filteredCommits = computed(() => {
    const user = this.selectedContributor();
    if (!user) return [];

    const typeFilter = this.selectedCommitType();
    const scopeFilter = this.selectedScope();

    return user.activity.featuresAndCommits.filter(commit => {
      const matchesType = typeFilter === 'ALL' || commit.type === typeFilter;
      const matchesScope = !scopeFilter || commit.scope === scopeFilter;
      return matchesType && matchesScope;
    });
  });

  toggleScopeFilter(scope: string): void {
    this.selectedScope.update(current => (current === scope ? null : scope));

    this.clickedSummaryCard.set(scope);
  }

  getRepoColor(user: ContributionSegment): string {
    const repoName = user.name ?? '';
    let hash = 0;

    for (let i = 0; i < repoName.length; i++) {
      hash = repoName.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % this.avatarColors.length;
    return this.avatarColors[index];
  }

  private readonly avatarColors = [
    '#b31459', // Rose Pink
    '#4a32c3',  // Indigo
    '#059669', // Emerald Green
    '#9ca3af',
    '#3b82f6'
  ];

  totalContributorCommits = computed(() => {
    const repos = this.selectedContributor()?.activity?.repositoriesContributedTo ?? [];
    return repos.reduce((sum, repo) => sum + (repo.totalCommitsCount ?? 0), 0);
  });

  getCommitPercentage(userCommits: number): number {
    const total = this.totalContributorCommits();
    return total > 0 ? userCommits / total : 0;
  }

}
