import { Component, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { catchError, of } from 'rxjs';
import { LucideAngularModule, Search, Save } from 'lucide-angular';

import { GitHubContributor } from './contributor-table.model';

@Component({
  selector: 'app-contributor-table',
  imports: [DecimalPipe, LucideAngularModule],
  templateUrl: './contributor-table.html',
  styleUrl: './contributor-table.scss',
})
export class ContributorTable {
  private http = inject(HttpClient);

  // Icons
  readonly SearchIcon = Search;
  readonly saveIcon = Save;

  // Loading & Error states
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);
  failedImageIds = signal<Set<number>>(new Set());

  // Fetch Angular GitHub contributors and convert Observable -> Signal
  contributors = toSignal(
    this.http
      .get<GitHubContributor[]>(
        'https://github.com'
      )
      .pipe(
        catchError(() => {
          this.errorMessage.set('Failed to load Angular contributors from GitHub.');
          return of([]);
        })
      ),
    { initialValue: [] }
  );

  // Search, Filter & Pagination Signals
  searchQuery = signal<string>('');
  selectedType = signal<string>('ALL');
  currentPage = signal<number>(1);
  pageSize = signal<number>(10);

  // Filtered list derived from contributors()
  filteredContributors = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const type = this.selectedType();

    return this.contributors().filter(contributor => {
      const matchesSearch = !query || contributor.login.toLowerCase().includes(query);
      const matchesType = type === 'ALL' || contributor.type === type;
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

  getInitials(login: string): string {
    return login.slice(0, 2).toUpperCase();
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
}
