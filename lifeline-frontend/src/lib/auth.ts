import { api } from './api';
import type { ApiResponse, User } from '@/types';

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export async function login(email: string, password: string) {
  const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
    email,
    password,
  });
  storeAuth(res.data.data);
  return res.data.data;
}

export async function register(name: string, email: string, password: string) {
  const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', {
    name,
    email,
    password,
  });
  storeAuth(res.data.data);
  return res.data.data;
}

export function logout() {
  const refreshToken = localStorage.getItem('lifeline_refresh_token');
  if (refreshToken) {
    api.post('/auth/logout', { refreshToken }).catch(() => {});
  }
  localStorage.removeItem('lifeline_access_token');
  localStorage.removeItem('lifeline_refresh_token');
  localStorage.removeItem('lifeline_user');
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('lifeline_user');
  return raw ? JSON.parse(raw) : null;
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('lifeline_access_token');
}

function storeAuth(data: AuthResponse) {
  localStorage.setItem('lifeline_access_token', data.accessToken);
  localStorage.setItem('lifeline_refresh_token', data.refreshToken);
  localStorage.setItem('lifeline_user', JSON.stringify(data.user));
}
