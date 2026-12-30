import {
  useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient,
} from '@tanstack/react-query';
import * as analysisApi from '@/api/analysis';
import * as outfitApi from '@/api/outfit';
import { uploadImage } from '@/api/upload';
import * as api from '@/api/wardrobe';
import type {
  CreateItemDto, LocalImage, Paginated, QueryItemsDto, UpdateItemDto, WardrobeItem,
} from '@/api/types';

const STALE = 5 * 60 * 1000;
const PAGE = 30;

export const nextPage = <T,>(p: Paginated<T>) => (p.page * p.limit < p.total ? p.page + 1 : undefined);

/** A wardrobe change affects lists, counts and the outfits that embed items. */
export function invalidateWardrobe(qc: QueryClient) {
  return Promise.all(
    [['wardrobe'], ['outfits', 'list'], ['outfits', 'infinite'], ['outfit'], ['subscription']].map(
      (queryKey) => qc.invalidateQueries({ queryKey }),
    ),
  );
}

export function useWardrobeList(filters: QueryItemsDto) {
  return useInfiniteQuery({
    queryKey: ['wardrobe', 'list', filters],
    queryFn: ({ pageParam }) => api.listItems({ ...filters, page: pageParam, limit: PAGE }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: STALE,
  });
}

/** Every active item (for the lock picker and onboarding progress). */
export function useAllItems() {
  return useQuery({
    queryKey: ['wardrobe', 'all'],
    queryFn: async () => {
      const all: WardrobeItem[] = [];
      for (let page = 1; ; page++) {
        const res = await api.listItems({ page, limit: 100 });
        all.push(...res.items);
        if (!nextPage(res)) return all;
      }
    },
    staleTime: STALE,
  });
}

export function useItem(id: string) {
  return useQuery({ queryKey: ['wardrobe', 'item', id], queryFn: () => api.getItem(id), staleTime: STALE });
}

/** 404 simply means the item was added without AI analysis. */
export function useItemAnalysis(itemId: string) {
  return useQuery({
    queryKey: ['wardrobe', 'analysis', itemId],
    queryFn: () => analysisApi.getItemAnalysis(itemId),
    staleTime: STALE,
  });
}

export function useReanalyze(itemId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => analysisApi.reanalyzeItem(itemId),
    onSuccess: (data) => qc.setQueryData(['wardrobe', 'analysis', itemId], data),
  });
}

/** Upload the photo, then run the AI analysis on it. */
export function useUploadAndAnalyze() {
  return useMutation({
    mutationFn: async (image: LocalImage) => {
      const { imageUrl } = await uploadImage(image);
      try {
        return { imageUrl, analysis: await analysisApi.analyzeImage(imageUrl), error: null };
      } catch (error) {
        // The upload succeeded: the user can still fill in the details by hand.
        return { imageUrl, analysis: null, error };
      }
    },
  });
}

export function useCreateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateItemDto) => api.createItem(dto),
    onSuccess: () => invalidateWardrobe(qc),
  });
}

/**
 * POST /wardrobe/items starts auto-generation without waiting for it, so poll briefly to
 * learn how many outfits appeared for the new item.
 */
export async function countAutoOutfits(itemId: string): Promise<number> {
  let count = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    await new Promise((r) => setTimeout(r, 1500));
    const res = await outfitApi.listOutfits({ generationType: 'AUTO', limit: 100 });
    count = res.items.filter((o) => o.triggerItemId === itemId).length;
    if (count) break;
  }
  return count;
}

export function useUpdateItem(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateItemDto) => api.updateItem(id, dto),
    onSuccess: (item) => {
      qc.setQueryData(['wardrobe', 'item', id], item);
      return invalidateWardrobe(qc);
    },
  });
}

export function useMarkWorn(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.markWorn(id),
    onSuccess: (item) => qc.setQueryData(['wardrobe', 'item', id], item),
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteItem(id),
    onMutate: async (id) => {
      const key = ['wardrobe', 'list'];
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueriesData<InfiniteData<Paginated<WardrobeItem>>>({ queryKey: key });
      qc.setQueriesData<InfiniteData<Paginated<WardrobeItem>>>({ queryKey: key }, (data) =>
        data && {
          ...data,
          pages: data.pages.map((p) => ({ ...p, items: p.items.filter((i) => i.id !== id) })),
        },
      );
      return { previous };
    },
    onError: (_e, _id, context) => {
      context?.previous.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => invalidateWardrobe(qc),
  });
}
