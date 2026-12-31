import { request } from './client';
import type {
  ArchiveOutfitResult, FavoriteResult, GenerateOutfitDto, Outfit, Paginated, QueryOutfitsDto,
  RegenerateResult,
} from './types';

export const listOutfits = (params: QueryOutfitsDto = {}) =>
  request<Paginated<Outfit>>({ url: '/outfits', params });

export const getOutfit = (id: string) => request<Outfit>({ url: `/outfits/${id}` });

/** Counts against the plan's daily on-demand quota. */
export const generateOutfits = (dto: GenerateOutfitDto) =>
  request<Outfit[]>({ method: 'POST', url: '/outfits/generate', data: dto });

export const regenerateForItem = (itemId: string) =>
  request<RegenerateResult>({ method: 'POST', url: `/outfits/regenerate/${itemId}` });

export const toggleFavorite = (id: string) =>
  request<FavoriteResult>({ method: 'POST', url: `/outfits/${id}/favorite` });

export const rateOutfit = (id: string, rating: number) =>
  request<Outfit>({ method: 'POST', url: `/outfits/${id}/rate`, data: { rating } });

export const archiveOutfit = (id: string) =>
  request<ArchiveOutfitResult>({ method: 'DELETE', url: `/outfits/${id}` });
