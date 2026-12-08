import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AcademicSession, Term } from '../models';

/**
 * Sessions and terms are needed by every role (admin, teacher, parent) to pick a
 * reporting period. Backed by the shared /api/sessions and /api/terms endpoints.
 */
@Injectable({ providedIn: 'root' })
export class ReferenceService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  getSessions() {
    return this.http.get<AcademicSession[]>(`${this.base}/sessions`);
  }

  getTerms(sessionId?: string | null) {
    const options = sessionId
      ? { params: new HttpParams().set('sessionId', sessionId) }
      : {};
    return this.http.get<Term[]>(`${this.base}/terms`, options);
  }
}
