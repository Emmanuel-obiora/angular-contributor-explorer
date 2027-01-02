import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

import { Contributor } from '../../explore/explore.model';
import { ExploreService } from '../../explore/explore.service';


@Component({
  selector: 'app-top-users',
  imports: [],
  templateUrl: './top-users.html',
  styleUrl: './top-users.scss',
})
export class TopUsers {
  failedImageIds = signal<Set<number>>(new Set());

  private readonly exploreService = inject(ExploreService);

  topUsers = toSignal(
  this.exploreService.getTopThreeContributors().pipe(catchError(() => of([]))),
  { initialValue: [] })


  onImageError(userId: number) {
    this.failedImageIds.update(ids => {
      const updated = new Set(ids);
      updated.add(userId);
      return updated;
    });
  }

  getInitials(user: Contributor): string {
    const parts = user.name?.trim().split(/\s+/) ?? [];
     if (parts?.length === 1) {
      return parts[0][0].toUpperCase();
    }
    
    const firstInitial = parts[0][0];
    const lastInitial = parts[parts.length - 1][0];

    return `${firstInitial}${lastInitial}`.toUpperCase();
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
    '#059669', // Emerald Green
    '#9ca3af',
    '#3b82f6'
  ];
}
