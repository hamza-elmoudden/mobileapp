import { useMutation } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useCallback } from 'react';
import * as authApi from '@/api/auth';
import type { LoginDto, RegisterDto } from '@/api/types';
import { useAuthStore } from '@/stores/authStore';

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const displayName = useAuthStore((s) => s.displayName);
  const startSession = useAuthStore((s) => s.startSession);
  const clearSession = useAuthStore((s) => s.clearSession);

  const login = useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: (result) => startSession(result),
  });

  const register = useMutation({
    mutationFn: ({ name, ...dto }: RegisterDto & { name: string }) => authApi.register(dto),
    onSuccess: (result, { name }) => startSession(result, { isNew: true, name: name.trim() }),
  });

  /** Cache cleanup happens in the root layout whenever the session ends. */
  const logout = useCallback(async () => {
    await clearSession();
    await Promise.all([Image.clearDiskCache(), Image.clearMemoryCache()]).catch(() => {});
  }, [clearSession]);

  return {
    user,
    name: displayName ?? user?.email.split('@')[0] ?? '',
    login,
    register,
    logout,
  };
}
