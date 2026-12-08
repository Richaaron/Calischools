export interface AcademicSession {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface SessionRequest {
  name: string;
  startDate: string;
  endDate: string;
}

export interface Term {
  id: string;
  academicSessionId: string;
  academicSessionName: string;
  name: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface TermRequest {
  academicSessionId: string;
  name: string;
  startDate: string;
  endDate: string;
}
