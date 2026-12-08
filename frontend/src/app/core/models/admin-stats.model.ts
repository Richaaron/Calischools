export interface AdminStats {
  classes: number;
  subjects: number;
  teachers: number;
  students: number;
  sessions: number;
  terms: number;
  currentSession: string | null;
  currentTerm: string | null;
}
