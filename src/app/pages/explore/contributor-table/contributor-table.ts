import { Component, inject, signal, computed, HostListener } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, Search, Save, EllipsisVertical, Eye } from 'lucide-angular';
import { catchError, of, tap } from 'rxjs';
import { RouterLink } from '@angular/router';

import { ExploreService } from '../explore.service';
import { Contributor } from '../explore.model';

@Component({
  selector: 'app-contributor-table',
  imports: [DecimalPipe, LucideAngularModule, RouterLink],
  templateUrl: './contributor-table.html',
  styleUrl: './contributor-table.scss',
})
export class ContributorTable {
  private readonly exploreService = inject(ExploreService);

  // Icons
  readonly SearchIcon = Search;
  readonly saveIcon = Save;
  readonly EllipsisIcon = EllipsisVertical;
  readonly EyeIcon = Eye;

  // Loading & Error states
  isLoading = signal<boolean>(true);
  failedImageIds = signal<Set<number>>(new Set());

  // Fetch Angular GitHub contributors and convert Observable -> Signal
  contributors = toSignal(
    this.exploreService.getAllContributors().pipe(
      tap(() => this.isLoading.set(false)),
      catchError(() => {
        this.isLoading.set(false);
        return of([]);
      })
    ),
    { initialValue: [] }
  );

  // Search, Filter & Pagination Signals
  searchQuery = signal<string>('');
  selectedType = signal<string>('ALL');
  currentPage = signal<number>(1);
  pageSize = signal<number>(30);

  // Filtered list derived from contributors()
  filteredContributors = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const type = this.selectedType();

    return this.contributors().filter(contributor => {
      const matchesSearch = !query || contributor.login.toLowerCase().includes(query);
      const matchesType = type === 'ALL' || contributor.type === type || contributor.login === type;
      return matchesSearch && matchesType;
    });
  });

  // Pagination calculations
  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredContributors().length / this.pageSize()))
  );

  paginatedContributors = computed(() => {
    const startIndex = (this.currentPage() - 1) * this.pageSize();
    return this.filteredContributors().slice(startIndex, startIndex + this.pageSize());
  });

  // Avatar Fallback Helpers (from earlier!)
  private readonly avatarColors = [
    '#2563eb', '#059669', '#d97706', '#7c3aed',
    '#db2777', '#0891b2', '#ea580c', '#4f46e5'
  ];

  onImageError(id: number): void {
    this.failedImageIds.update(ids => new Set(ids).add(id));
  }

  getInitials(contributor: Contributor): string {
    const parts = contributor.name?.trim().split(/\s+/) ?? [];
     if (parts?.length === 1) {
      return parts[0][0].toUpperCase();
    }
    const firstInitial = parts[0][0];
    const lastInitial = parts[parts.length - 1][0];

    return `${firstInitial}${lastInitial}`.toUpperCase();
  }

  getAvatarColor(login: string): string {
    let hash = 0;
    for (let i = 0; i < login.length; i++) {
      hash = login.charCodeAt(i) + ((hash << 5) - hash);
    }
    return this.avatarColors[Math.abs(hash) % this.avatarColors.length];
  }

  // Toolbar & Pagination Handlers
  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  onTypeChange(event: Event): void {
    this.selectedType.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  // Stores the ID of the row whose dropdown is currently open
  openMenuUserId = signal<number | null>(null);

  toggleMenu(event: Event, userId: number): void {
    event.stopPropagation(); // Prevents the document click listener from closing it immediately
    this.openMenuUserId.update(current => (current === userId ? null : userId));
  }

  // Closes the dropdown whenever the user clicks anywhere else on the page
  @HostListener('document:click')
  closeMenu(): void {
    this.openMenuUserId.set(null);
  }
}
