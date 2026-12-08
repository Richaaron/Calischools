import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  ClassSubject,
  FormClassStudent,
  RecomputeRequest,
  SchoolClass,
  ScoreSheet,
  ScoreSheetSaveRequest,
  Student,
  StudentRequest,
  TeacherProfile,
  TermResultSaveRequest,
} from '../models';

@Injectable({ providedIn: 'root' })
export class TeacherService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/teacher`;

  getProfile() {
    return this.http.get<TeacherProfile>(`${this.base}/profile`);
  }

  getClasses() {
    return this.http.get<SchoolClass[]>(`${this.base}/classes`);
  }

  getClassSubjects(classId: string) {
    return this.http.get<ClassSubject[]>(`${this.base}/class-subjects`, {
      params: new HttpParams().set('classId', classId),
    });
  }

  getScoreSheet(classSubjectId: string, termId: string) {
    return this.http.get<ScoreSheet>(`${this.base}/score-sheet`, {
      params: new HttpParams().set('classSubjectId', classSubjectId).set('termId', termId),
    });
  }

  saveScoreSheet(request: ScoreSheetSaveRequest) {
    return this.http.post<ScoreSheet>(`${this.base}/score-sheet`, request);
  }

  getFormClass(classId: string, termId: string) {
    return this.http.get<FormClassStudent[]>(`${this.base}/form-class`, {
      params: new HttpParams().set('classId', classId).set('termId', termId),
    });
  }

  saveTermResult(request: TermResultSaveRequest) {
    return this.http.post<unknown>(`${this.base}/term-result`, request);
  }

  recompute(request: RecomputeRequest) {
    return this.http.post<void>(`${this.base}/results/recompute`, request);
  }

  getStudents(classId?: string) {
    let params = new HttpParams();
    if (classId) {
      params = params.set('classId', classId);
    }
    return this.http.get<Student[]>(`${this.base}/students`, { params });
  }

  createStudent(request: StudentRequest) {
    return this.http.post<Student>(`${this.base}/students`, request);
  }

  deleteStudent(id: string) {
    return this.http.delete<void>(`${this.base}/students/${id}`);
  }
}
