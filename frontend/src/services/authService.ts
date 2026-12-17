import { apiRequest } from './apiClient';

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'manager' | 'operator';
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in_minutes: number;
  user: AuthUser;
}

export async function loginWithCredentials(
  email: string,
  password: string
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export async function getAuthenticatedProfile(token: string): Promise<AuthUser> {
  return apiRequest<AuthUser>('/auth/me', {
    method: 'GET',
    token,
  });
}
