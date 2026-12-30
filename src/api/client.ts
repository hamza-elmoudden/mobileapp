import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import type { ApiFailure, ApiSuccess, AuthTokens, LocalImage } from './types';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    message: string,
    /** 0 = the server could not be reached */
    readonly status: number,
    readonly errors?: string[],
    /** The untranslated English message: match on this, `message` follows the UI language. */
    readonly code: string = message,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const http = axios.create({ baseURL: API_URL, timeout: 20_000 });

/** AI vision calls can take a while (backend allows 60 s per attempt). */
export const SLOW_TIMEOUT = 130_000;

http.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', useUiStore.getState().lang);
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

let refreshing: Promise<string> | null = null;

/** Single-flight token refresh: parallel 401s share one POST /auth/refresh. */
export function refreshAccessToken(): Promise<string> {
  refreshing ??= (async () => {
    const { refreshToken, setTokens, clearSession } = useAuthStore.getState();
    try {
      if (!refreshToken) throw new ApiError('Session expired', 401);
      // Plain axios: must not pass through the interceptors below.
      const res = await axios.post<ApiSuccess<AuthTokens>>(
        `${API_URL}/auth/refresh`,
        { refreshToken },
        { timeout: 20_000, headers: { 'Accept-Language': useUiStore.getState().lang } },
      );
      // Ignore the result if the user logged out or switched accounts meanwhile.
      if (useAuthStore.getState().refreshToken !== refreshToken) {
        throw new ApiError('Session changed', 401);
      }
      await setTokens(res.data.data);
      return res.data.data.accessToken;
    } catch (err) {
      const error = toApiError(err);
      // Only a rejected token ends the session; being offline must not log the user out.
      if ((error.status === 401 || error.status === 400) &&
          useAuthStore.getState().refreshToken === refreshToken) {
        await clearSession();
      }
      throw error;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as Partial<ApiFailure> | undefined;
    if (err.response) {
      const message = body?.message ?? err.message;
      return new ApiError(message, err.response.status, body?.errors, body?.error);
    }
    return new ApiError(err.message, 0);
  }
  return new ApiError(err instanceof Error ? err.message : String(err), 0);
}

http.interceptors.response.use(undefined, async (err: AxiosError) => {
  const config = err.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
  if (err.response?.status === 401 && config && !config._retried && !config.url?.startsWith('/auth/')) {
    config._retried = true;
    await refreshAccessToken();
    return http(config);
  }
  throw toApiError(err);
});

/** Runs a request and unwraps the `{ success, data }` envelope. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res = await http.request<ApiSuccess<T>>(config);
  return res.data.data;
}

/** multipart/form-data with exactly one `file` field (the backend rejects extra fields). */
export function uploadFile<T>(url: string, image: LocalImage, method: 'POST' | 'PUT' = 'POST') {
  const form = new FormData();
  // React Native's FormData takes a { uri, name, type } descriptor for local files.
  form.append('file', image as unknown as Blob);
  return request<T>({
    url,
    method,
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' },
    transformRequest: (data) => data,
    timeout: SLOW_TIMEOUT,
  });
}

/** Turns an imageUrl from the API ("/uploads/..." or https) into something loadable. */
export function resolveUrl(path: string): string {
  return path.startsWith('/') ? `${API_URL}${path}` : path;
}
