import { request, SLOW_TIMEOUT, uploadFile } from './client';
import type {
  CreateItemDto, LocalImage, Paginated, QueryItemsDto, UpdateItemDto, WardrobeItem,
} from './types';

const BASE = '/wardrobe/items';

export const listItems = (params: QueryItemsDto = {}) =>
  request<Paginated<WardrobeItem>>({ url: BASE, params });

export const getItem = (id: string) => request<WardrobeItem>({ url: `${BASE}/${id}` });

/** Without analysisId or full attributes the backend analyzes imageUrl inline, so allow time. */
export const createItem = (dto: CreateItemDto) =>
  request<WardrobeItem>({ method: 'POST', url: BASE, data: dto, timeout: SLOW_TIMEOUT });

/** One step: upload + AI analysis + create. */
export const uploadItem = (image: LocalImage) =>
  uploadFile<WardrobeItem>(`${BASE}/upload`, image);

export const updateItem = (id: string, dto: UpdateItemDto) =>
  request<WardrobeItem>({ method: 'PATCH', url: `${BASE}/${id}`, data: dto });

/** Soft delete (sets isArchived). */
export const deleteItem = (id: string) =>
  request<WardrobeItem>({ method: 'DELETE', url: `${BASE}/${id}` });

export const markWorn = (id: string) =>
  request<WardrobeItem>({ method: 'POST', url: `${BASE}/${id}/worn` });
