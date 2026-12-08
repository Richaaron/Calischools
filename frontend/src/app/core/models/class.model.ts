export interface SchoolClass {
  id: string;
  name: string;
  schoolSection: string;
  level: string;
  formTeacherId?: string | null;
  formTeacherName?: string | null;
}

export interface SchoolClassRequest {
  name: string;
  schoolSection: string;
  level: string;
}
