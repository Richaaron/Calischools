export interface Teacher {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  staffId: string;
}

export interface TeacherRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  staffId: string;
}

export interface TeacherCreated extends Teacher {
  temporaryPassword: string;
}

export interface ResetPasswordResponse {
  temporaryPassword: string;
}

export interface TeacherProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  staffId: string;
}

export interface TeacherAssignment {
  teacherId: string;
  formClasses: string[];
  subjectClasses: string[];
}
