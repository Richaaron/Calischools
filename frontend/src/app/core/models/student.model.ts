export interface ParentGuardian {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  relationship: string;
}

export interface Student {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  schoolSection: string;
  schoolClassId: string;
  schoolClassName: string;
  parents: ParentGuardian[];
  parentAccountCreated?: boolean;
  temporaryPassword?: string;
}

export interface ParentRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  relationship: string;
}

export interface StudentRequest {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  admissionNumber: string;
  schoolClassId: string;
  parent?: ParentRequest;
}

export interface LinkParentRequest {
  email: string;
}

export interface Child {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  schoolSection: string;
  schoolClassId: string;
  schoolClassName: string;
}
