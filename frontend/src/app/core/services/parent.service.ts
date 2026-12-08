import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Child, ReportCard } from '../models';

@Injectable({ providedIn: 'root' })
export class ParentService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/parent`;

  getChildren() {
    return this.http.get<Child[]>(`${this.base}/children`);
  }

  getChildResults(studentId: string, termId: string) {
    return this.http.get<ReportCard>(`${this.base}/children/${studentId}/results`, {
      params: new HttpParams().set('termId', termId),
    });
  }

  getChildReportCardPdf(studentId: string, termId: string) {
    return this.http.get(`${this.base}/children/${studentId}/report-card/pdf`, {
      params: new HttpParams().set('termId', termId),
      responseType: 'blob',
    });
  }
}
