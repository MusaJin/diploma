export type Role = 'student' | 'teacher' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  role: Role;
  createdAt: string;
}
