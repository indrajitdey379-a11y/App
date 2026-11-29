
export type UserRole = "user" | "admin";

export interface User {
  _id?: string;
  name: string;
  username?: string;
  email: string;
  passwordHash?: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  id: string;
  name: string;
  username?: string;
  email: string;
  avatar?: string;
  role: UserRole;
}
