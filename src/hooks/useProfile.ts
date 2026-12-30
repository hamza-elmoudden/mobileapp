import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as analysisApi from '@/api/analysis';
import * as api from '@/api/profile';
import type { BodyProportions, LocalImage, PhotoType, UpdateProfileDto, UserAccount } from '@/api/types';

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: api.getProfile, staleTime: 60_000 });
}

export function useSubscription() {
  return useQuery({ queryKey: ['subscription'], queryFn: api.getSubscription, staleTime: 0 });
}

function useAccountMutation<V>(mutationFn: (v: V) => Promise<UserAccount>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: (data) => qc.setQueryData(['profile'], data) });
}

export const useUpdateProfile = () => useAccountMutation((dto: UpdateProfileDto) => api.updateProfile(dto));

export const useUploadPhoto = () =>
  useAccountMutation(({ type, image }: { type: PhotoType; image: LocalImage }) => api.uploadPhoto(type, image));

export const useDeletePhoto = () => useAccountMutation((type: PhotoType) => api.deletePhoto(type));

export function useAnalyzeProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: analysisApi.analyzeProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  });
}

export function parseProportions(raw: string | null | undefined): BodyProportions {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    return value && typeof value === 'object' ? (value as BodyProportions) : {};
  } catch {
    return {}; // the field is free-form text
  }
}
