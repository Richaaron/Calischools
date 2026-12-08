export interface SchoolClass {
  id: string;
  name: string;
  schoolSection: string;
  level: string;
}

export interface SchoolClassRequest {
  name: string;
  schoolSection: string;
  level: string;
}
