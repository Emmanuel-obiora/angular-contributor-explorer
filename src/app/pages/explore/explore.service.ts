import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';

import { Contributor } from './explore.model';
import { UserDetails } from './explore.model';

@Injectable({
  providedIn: 'root'
})
export class ExploreService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api/contributors';

  errorMessage = signal<string | null>(null);

  /**
   * GET /contributors
   * Retrieves all Angular contributors with profile details (name, followers, repos, gists)
   */
  getAllContributors(): Observable<Contributor[]> {
    return this.http.get<Contributor[]>(this.baseUrl).pipe(
        catchError(() => {
          this.errorMessage.set('Failed to load Angular contributors from GitHub.');
          return of([]);
        })
      )
  }

  /**
   * GET /contributors/top
   * Retrieves the top 3 contributors by commit count
   */
  getTopThreeContributors(): Observable<Contributor[]> {
    return this.http.get<Contributor[]>(`${this.baseUrl}/top`);
  }

  /**
   * GET /contributors/:id
   * Retrieves a single contributor by their GitHub numeric ID
   */
  getContributorById(id: number): Observable<UserDetails> {
    return this.http.get<UserDetails>(`${this.baseUrl}/${id}`);
  }
}
