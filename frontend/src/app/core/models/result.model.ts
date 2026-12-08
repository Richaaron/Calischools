export interface TermResultRow {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  subjectCount: number;
  totalScore: number;
  average: number;
  position: number;
  classSize: number;
  published: boolean;
  classTeacherRemark: string;
  principalRemark: string;
}

export interface PublishRequest {
  classId: string;
  termId: string;
}

export interface PrincipalRemarkRequest {
  studentId: string;
  termId: string;
  principalRemark: string;
}

export interface RecomputeRequest {
  classId: string;
  termId: string;
}
