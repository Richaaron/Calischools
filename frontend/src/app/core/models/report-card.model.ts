export interface AffectiveTraits {
  punctuality: number;
  neatness: number;
  honesty: number;
  politness: number;
  participation: number;
}

export interface PsychomotorSkills {
  handwriting: number;
  sports: number;
  drawing: number;
  handlingTools: number;
}

export interface ReportCardLine {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  firstCa: number;
  secondCa: number;
  exam: number;
  total: number;
  grade: string;
  remark: string;
  subjectPosition: number;
  classAverage: number;
  highest: number;
  lowest: number;
}

export interface ReportCard {
  schoolName: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  className: string;
  schoolSection: string;
  sessionName: string;
  termName: string;
  termId: string;
  lines: ReportCardLine[];
  subjectCount: number;
  totalScore: number;
  average: number;
  position: number;
  classSize: number;
  affective: AffectiveTraits;
  psychomotor: PsychomotorSkills;
  classTeacherRemark: string;
  principalRemark: string;
  published: boolean;
}
