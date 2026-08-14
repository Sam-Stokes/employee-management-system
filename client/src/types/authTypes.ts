export type UserRole = 'admin' | 'hr' | 'employee';

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  employeeId?: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};
