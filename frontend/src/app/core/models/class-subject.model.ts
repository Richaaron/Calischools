export interface ClassSubject {
  id: string;
  schoolClassId: string;
  schoolClassName: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  teacherId: string | null;
  teacherName: string | null;
}

export interface ClassSubjectRequest {
  schoolClassId: string;
  subjectId: string;
  teacherId: string | null;
}

export interface ClassSubjectUpdateRequest {
  teacherId: string | null;
}
