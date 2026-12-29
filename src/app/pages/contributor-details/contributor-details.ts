import { Component, inject, computed, signal } from '@angular/core';
import {
  LucideAngularModule,
  ArrowLeft,
  Users,
  BookOpen,
  FileCode,
  GitCommit,
  ExternalLink
} from 'lucide-angular';
import { DecimalPipe, DatePipe } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';

import { ExploreService } from '../explore/explore.service';

import { StatCard } from './contribution-details.interface';
import { ContributionSegment } from './contribution-details.interface';

@Component({
  selector: 'app-contributor-details',
  imports: [LucideAngularModule, DecimalPipe, RouterLink, DatePipe],
  templateUrl: './contributor-details.html',
  styleUrl: './contributor-details.scss',
})
export class ContributorDetails {
  private readonly exploreService = inject(ExploreService);
  private readonly route = inject(ActivatedRoute);

  cardTitle = 'Where the work goes';

  readonly ArrowLeftIcon = ArrowLeft;
  readonly UsersIcon = Users;
  readonly BookOpenIcon = BookOpen;
  readonly FileCodeIcon = FileCode;
  readonly GitCommitIcon = GitCommit;
  readonly ExternalLinkIcon = ExternalLink;


  selectedContributor = toSignal(
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      switchMap(id => this.exploreService.getContributorById(id)),
      catchError(() => of(null))
    ),
    { initialValue: null }
  );

  cards = computed<StatCard[]>(() => {
    const contributor = this.selectedContributor();
    
    return [
      {
        id: 1,
        name: 'Contributions',
        value: contributor?.contributions,
      },
      {
        id: 2,
        name: 'Followers',
        value: contributor?.followers,
      },
      {
        id: 3,
        name: 'Public repos',
        value: contributor?.public_repos,
      },
      {
        id: 4,
        name: 'Public gist',
        value: contributor?.public_gists,
      },
    ];
  });

  segments = signal<ContributionSegment[]>([
    { label: 'angular', percentage: 56, color: '#dd0031' },
    { label: 'components', percentage: 24, color: '#3b82f6' },
    { label: 'angular-cli', percentage: 14, color: '#10b981' },
    { label: 'others', percentage: 6, color: '#9ca3af' },
  ]);

}
