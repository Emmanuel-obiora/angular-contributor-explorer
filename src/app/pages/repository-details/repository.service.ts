import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';

import { RepositoryDetails } from './repository.dto';

@Injectable({
  providedIn: 'root',
})
export class RepositoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api';

  errorMessage = signal<string | null>(null);

  getRepositoryDetails(owner: string, repo: string): Observable<RepositoryDetails> {
    return this.http.get<RepositoryDetails>(`${this.baseUrl}/repos/${owner}/${repo}`);
  }
}
