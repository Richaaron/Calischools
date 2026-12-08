export interface ScoreSheetRow {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  firstCa: number | null;
  secondCa: number | null;
  exam: number | null;
  total: number | null;
  grade: string | null;
}

export interface ScoreSheet {
  classSubjectId: string;
  subjectName: string;
  className: string;
  termId: string;
  termName: string;
  maxFirstCa: number;
  maxSecondCa: number;
  maxExam: number;
  rows: ScoreSheetRow[];
}

export interface ScoreEntryRow {
  studentId: string;
  firstCa: number | null;
  secondCa: number | null;
  exam: number | null;
}

export interface ScoreSheetSaveRequest {
  classSubjectId: string;
  termId: string;
  rows: ScoreEntryRow[];
}
