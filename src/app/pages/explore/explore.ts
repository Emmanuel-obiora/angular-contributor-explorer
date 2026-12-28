import { Component, signal, inject, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, tap, interval } from 'rxjs';

import { Contributor } from './explore.model';
import { ContributorTable } from './contributor-table/contributor-table';

import { ExploreService } from './explore.service';

@Component({
  selector: 'app-explore',
  imports: [DecimalPipe, ContributorTable],
  templateUrl: './explore.html',
  styleUrl: './explore.scss',
})
export class Explore {
  failedImageIds = signal<Set<number>>(new Set());
  lastUpdated = signal<Date | null>(null);

  // Emits every 30 seconds so the "mins ago" label updates live on screen
  private readonly tick = toSignal(interval(30_000), { initialValue: 0 });

  private readonly exploreService = inject(ExploreService);

  topUsers = toSignal(
    this.exploreService.getTopThreeContributors().pipe(
      tap(() => this.lastUpdated.set(new Date())),
      catchError(() => of([]))
    ),
  { initialValue: [] })

  // Automatically recalculates whenever lastUpdated() or tick() changes
  lastUpdatedText = computed<string | null>(() => {
    this.tick(); // Subscribe to periodic ticks
    const updated = this.lastUpdated();
    if (!updated) return null;

      const diffMs = Date.now() - updated.getTime();
      const diffMins = Math.floor(diffMs / 60_000);

      if (diffMins < 1) {
        return 'Updated just now';
      }
      if (diffMins === 1) {
        return 'Last updated 1 min ago';
      }
      if (diffMins < 60) {
        return `Last updated ${diffMins} mins ago`;
      }

      const diffHours = Math.floor(diffMins / 60);
      return diffHours === 1
        ? 'Last updated 1 hour ago'
        : `Last updated ${diffHours} hours ago`;
    });

  //  selectedContributor = signal<Contributor | null>(null);

  // 3. Load single contributor on demand (e.g., when clicking a table row)
  // viewContributor(id: number): void {
  //   this.exploreService.getContributorById(id).subscribe({
  //     next: (contributor) => this.selectedContributor.set(contributor),
  //     error: (err) => console.error('Failed to fetch contributor:', err)
  //   });

  onImageError(userId: number) {
    this.failedImageIds.update(ids => {
      const updated = new Set(ids);
      updated.add(userId);
      return updated;
    });
  }

  getInitials(user: Contributor): string {
    const name = user.name?.charAt(0) ?? '';
    // const last = user.lastName?.charAt(0) ?? '';
    return name.toUpperCase();
  }

  getAvatarColor(user: Contributor): string {
    const fullName = user.name ?? '';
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
    '#059669' // Emerald Green
  ];
}
