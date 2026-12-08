export type Role = 'ADMIN' | 'TEACHER' | 'PARENT';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  username: string;
  role: Role;
  mustChangePassword: boolean;
  displayName: string;
  profileId: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface MeResponse {
  username: string;
  role: Role;
  displayName: string;
  mustChangePassword: boolean;
  profileId: string;
}

export interface SessionUser {
  username: string;
  role: Role;
  displayName: string;
  mustChangePassword: boolean;
  profileId: string;
}

export interface Profile {
  role: Role;
  username: string;
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface ProfileUpdate {
  displayName: string;
  firstName: string;
  lastName: string;
  phone: string;
}
