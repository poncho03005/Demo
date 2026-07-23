import { apiRequest } from './client';
import type { AuthUser } from '../state/authStore';

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export function register(email: string, password: string, displayName: string) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    auth: false,
    body: { email, password, displayName },
  });
}

export function login(email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    auth: false,
    body: { email, password },
  });
}

export interface MeResponse {
  user: AuthUser;
  garminConnected: boolean;
}

export function fetchMe() {
  return apiRequest<MeResponse>('/me');
}
