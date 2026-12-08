import { AffectiveTraits, PsychomotorSkills } from './report-card.model';

export interface FormClassStudent {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  subjectCount: number;
  totalScore: number;
  average: number;
  position: number;
  classSize: number;
  affective: AffectiveTraits;
  psychomotor: PsychomotorSkills;
  classTeacherRemark: string;
  principalRemark: string;
}

export interface TermResultSaveRequest {
  studentId: string;
  termId: string;
  affective: AffectiveTraits;
  psychomotor: PsychomotorSkills;
  classTeacherRemark: string;
}
