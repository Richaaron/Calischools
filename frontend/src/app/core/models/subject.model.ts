export interface Subject {
  id: string;
  code: string;
  name: string;
  schoolSection: string;
  department: string;
  core: boolean;
}

export interface SubjectRequest {
  code: string;
  name: string;
  schoolSection: string;
  department: string;
  core: boolean;
}
