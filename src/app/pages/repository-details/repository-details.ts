import { Component, inject, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, tap, switchMap, map } from 'rxjs';
import { DecimalPipe } from '@angular/common';

import { RepositoryService } from './repository.service';
import { ExploreService } from '../explore/explore.service';
import { RepositoryDetails as repoInterface, RepoContributorSummary } from './repository.dto';

@Component({
  selector: 'app-repository-details',
  imports: [ DecimalPipe],
  templateUrl: './repository-details.html',
  styleUrl: './repository-details.scss',
})
export class RepositoryDetails {
  failedImageIds = signal<Set<number>>(new Set());
  private readonly repositoryService = inject(RepositoryService);
  private readonly exploreService = inject(ExploreService);
  private readonly route = inject(ActivatedRoute);
  private paramMap = toSignal(this.route.paramMap);
  private router = inject(Router);
  
  private returnUrl: string = history.state?.returnUrl || '/contributors';
  isLoading = signal<boolean>(true);

  repoData = toSignal<repoInterface | null>(
    this.route.paramMap.pipe(
      map(params => ({
        owner: params.get('owner') ?? '',
        repo: params.get('repo') ?? '',
      })),
      switchMap(({owner,repo}) => this.repositoryService.getRepositoryDetails(owner, repo)),
      catchError(() => of(null))
    ),
    { initialValue: null }
  );

  onImageError(userId: number) {
    this.failedImageIds.update(ids => {
      const updated = new Set(ids);
      updated.add(userId);
      return updated;
    });
  }

  getInitials(contributor: RepoContributorSummary): string {
    const parts = contributor.name?.trim().split(/\s+/) ?? [];
     if (parts?.length === 1) {
      return parts[0][0].toUpperCase();
    }    
    const firstInitial = parts[0][0];
    const lastInitial = parts[parts.length - 1][0];

    return `${firstInitial}${lastInitial}`.toUpperCase();
  }

  getAvatarColor(contributor: RepoContributorSummary): string {
    const fullName = contributor.name ?? '';
    let hash = 0;

    for (let i = 0; i < fullName.length; i++) {
      hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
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

  // Return to the previous page
  goBack(): void {
    this.router.navigateByUrl(`/contributor/${this.returnUrl}`);
  }

  contributor = toSignal(
    this.exploreService.getContributorById(Number(this.returnUrl)).pipe(
      catchError(() => of(null))
    ),
  { initialValue: null })

}
