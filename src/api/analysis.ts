import { request, SLOW_TIMEOUT } from './client';
import type {
  BatchReanalyzeResult, ClothingAnalysis, ReanalysisReason, UserProfile,
} from './types';

/** Returns a pending analysis; pass its id as `analysisId` when creating the item. */
export const analyzeImage = (imageUrl: string) =>
  request<ClothingAnalysis>({
    method: 'POST', url: '/analysis/analyze', data: { imageUrl }, timeout: SLOW_TIMEOUT,
  });

/** Analyzes the saved face/body photos and writes the result to the profile. */
export const analyzeProfile = () =>
  request<UserProfile>({ method: 'POST', url: '/analysis/profile', timeout: SLOW_TIMEOUT });

export const batchReanalyze = (batchSize?: number) =>
  request<BatchReanalyzeResult>({
    method: 'POST', url: '/analysis/batch-reanalyze', data: { batchSize }, timeout: SLOW_TIMEOUT,
  });

export const getItemAnalysis = (itemId: string) =>
  request<ClothingAnalysis>({ url: `/analysis/items/${itemId}` });

export const reanalyzeItem = (itemId: string, reason: ReanalysisReason = 'user_requested') =>
  request<ClothingAnalysis>({
    method: 'POST', url: `/analysis/items/${itemId}/reanalyze`, data: { reason },
    timeout: SLOW_TIMEOUT,
  });
