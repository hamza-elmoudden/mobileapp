import { request } from './client';
import type { AuthResult, AuthTokens, LoginDto, RegisterDto } from './types';

export const register = (dto: RegisterDto) =>
  request<AuthResult>({ method: 'POST', url: '/auth/register', data: dto });

export const login = (dto: LoginDto) =>
  request<AuthResult>({ method: 'POST', url: '/auth/login', data: dto });

export const refresh = (refreshToken: string) =>
  request<AuthTokens>({ method: 'POST', url: '/auth/refresh', data: { refreshToken } });

// The backend has no logout endpoint: logging out means discarding the tokens on the device.
