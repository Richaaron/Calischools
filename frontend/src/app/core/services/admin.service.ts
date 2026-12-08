import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  AcademicSession,
  AdminStats,
  ClassSubject,
  ClassSubjectRequest,
  ClassSubjectUpdateRequest,
  GradingScale,
  GradingScaleInput,
  LinkParentRequest,
  PrincipalRemarkRequest,
  PublishRequest,
  ReportCard,
  ResetPasswordResponse,
  SchoolClass,
  SchoolClassRequest,
  SessionRequest,
  Student,
  StudentRequest,
  Subject,
  SubjectRequest,
  Teacher,
  TeacherAssignment,
  TeacherCreated,
  TeacherRequest,
  Term,
  TermRequest,
  TermResultRow,
} from '../models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/admin`;

  // Sessions
  getSessions() {
    return this.http.get<AcademicSession[]>(`${this.base}/sessions`);
  }

  getStats() {
    return this.http.get<AdminStats>(`${this.base}/stats`);
  }

  createSession(request: SessionRequest) {
    return this.http.post<AcademicSession>(`${this.base}/sessions`, request);
  }

  updateSession(id: string, request: SessionRequest) {
    return this.http.put<AcademicSession>(`${this.base}/sessions/${id}`, request);
  }

  setCurrentSession(id: string) {
    return this.http.post<void>(`${this.base}/sessions/${id}/set-current`, {});
  }

  deleteSession(id: string) {
    return this.http.delete<void>(`${this.base}/sessions/${id}`);
  }

  // Terms
  getTerms(sessionId: string) {
    return this.http.get<Term[]>(`${this.base}/sessions/${sessionId}/terms`);
  }

  createTerm(request: TermRequest) {
    return this.http.post<Term>(`${this.base}/terms`, request);
  }

  setCurrentTerm(id: string) {
    return this.http.post<void>(`${this.base}/terms/${id}/set-current`, {});
  }

  deleteTerm(id: string) {
    return this.http.delete<void>(`${this.base}/terms/${id}`);
  }

  // Classes
  getClasses(section?: string) {
    return this.http.get<SchoolClass[]>(`${this.base}/classes`, {
      params: this.sectionParams(section),
    });
  }

  createClass(request: SchoolClassRequest) {
    return this.http.post<SchoolClass>(`${this.base}/classes`, request);
  }

  updateClass(id: string, request: SchoolClassRequest) {
    return this.http.put<SchoolClass>(`${this.base}/classes/${id}`, request);
  }

  deleteClass(id: string) {
    return this.http.delete<void>(`${this.base}/classes/${id}`);
  }

  setClassFormTeacher(id: string, teacherId: string | null) {
    return this.http.put<SchoolClass>(`${this.base}/classes/${id}/form-teacher`, { teacherId });
  }

  // Subjects
  getSubjects(section?: string) {
    return this.http.get<Subject[]>(`${this.base}/subjects`, {
      params: this.sectionParams(section),
    });
  }

  createSubject(request: SubjectRequest) {
    return this.http.post<Subject>(`${this.base}/subjects`, request);
  }

  updateSubject(id: string, request: SubjectRequest) {
    return this.http.put<Subject>(`${this.base}/subjects/${id}`, request);
  }

  deleteSubject(id: string) {
    return this.http.delete<void>(`${this.base}/subjects/${id}`);
  }

  // Class Subjects
  getClassSubjects(classId: string) {
    return this.http.get<ClassSubject[]>(`${this.base}/class-subjects`, {
      params: new HttpParams().set('classId', classId),
    });
  }

  createClassSubject(request: ClassSubjectRequest) {
    return this.http.post<ClassSubject>(`${this.base}/class-subjects`, request);
  }

  updateClassSubject(id: string, request: ClassSubjectUpdateRequest) {
    return this.http.put<ClassSubject>(`${this.base}/class-subjects/${id}`, request);
  }

  deleteClassSubject(id: string) {
    return this.http.delete<void>(`${this.base}/class-subjects/${id}`);
  }

  // Grading Scales
  getGradingScales(section?: string) {
    return this.http.get<GradingScale[]>(`${this.base}/grading-scales`, {
      params: this.sectionParams(section),
    });
  }

  saveGradingScales(scales: GradingScaleInput[]) {
    return this.http.put<GradingScale[]>(`${this.base}/grading-scales`, scales);
  }

  // Teachers
  getTeachers() {
    return this.http.get<Teacher[]>(`${this.base}/teachers`);
  }

  createTeacher(request: TeacherRequest) {
    return this.http.post<TeacherCreated>(`${this.base}/teachers`, request);
  }

  updateTeacher(id: string, request: TeacherRequest) {
    return this.http.put<Teacher>(`${this.base}/teachers/${id}`, request);
  }

  resetTeacherPassword(id: string) {
    return this.http.post<ResetPasswordResponse>(`${this.base}/teachers/${id}/reset-password`, {});
  }

  deleteTeacher(id: string) {
    return this.http.delete<void>(`${this.base}/teachers/${id}`);
  }

  getTeacherAssignments() {
    return this.http.get<TeacherAssignment[]>(`${this.base}/teachers/assignments`);
  }

  // Students
  getStudents(classId?: string, search?: string) {
    let params = new HttpParams();
    if (classId) {
      params = params.set('classId', classId);
    }
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<Student[]>(`${this.base}/students`, { params });
  }

  createStudent(request: StudentRequest) {
    return this.http.post<Student>(`${this.base}/students`, request);
  }

  updateStudent(id: string, request: StudentRequest) {
    return this.http.put<Student>(`${this.base}/students/${id}`, request);
  }

  linkParent(id: string, request: LinkParentRequest) {
    return this.http.post<Student>(`${this.base}/students/${id}/link-parent`, request);
  }

  deleteStudent(id: string) {
    return this.http.delete<void>(`${this.base}/students/${id}`);
  }

  // Results
  getResults(classId: string, termId: string) {
    return this.http.get<TermResultRow[]>(`${this.base}/results`, {
      params: new HttpParams().set('classId', classId).set('termId', termId),
    });
  }

  publishResults(request: PublishRequest) {
    return this.http.post<void>(`${this.base}/results/publish`, request);
  }

  unpublishResults(request: PublishRequest) {
    return this.http.post<void>(`${this.base}/results/unpublish`, request);
  }

  savePrincipalRemark(request: PrincipalRemarkRequest) {
    return this.http.post<TermResultRow>(`${this.base}/results/principal-remark`, request);
  }

  getReportCard(studentId: string, termId: string) {
    return this.http.get<ReportCard>(`${this.base}/students/${studentId}/report-card`, {
      params: new HttpParams().set('termId', termId),
    });
  }

  getReportCardPdf(studentId: string, termId: string) {
    return this.http.get(`${this.base}/students/${studentId}/report-card/pdf`, {
      params: new HttpParams().set('termId', termId),
      responseType: 'blob',
    });
  }

  private sectionParams(section?: string): HttpParams {
    return section ? new HttpParams().set('section', section) : new HttpParams();
  }
}
