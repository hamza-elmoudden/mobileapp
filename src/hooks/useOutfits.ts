import {
  useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient, type QueryKey,
} from '@tanstack/react-query';
import * as api from '@/api/outfit';
import type { GenerateOutfitDto, Outfit, QueryOutfitsDto, Season } from '@/api/types';
import { nextPage } from './useWardrobe';

/** Outfits are always considered stale so fresh generations show up. */
const STALE = 0;

export function useOutfitList(params: QueryOutfitsDto) {
  return useQuery({
    queryKey: ['outfits', 'list', params],
    queryFn: () => api.listOutfits(params),
    staleTime: STALE,
  });
}

export function useInfiniteOutfits(params: QueryOutfitsDto) {
  return useInfiniteQuery({
    queryKey: ['outfits', 'infinite', params],
    queryFn: ({ pageParam }) => api.listOutfits({ ...params, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: STALE,
  });
}

export function useOutfit(id: string) {
  return useQuery({ queryKey: ['outfit', id], queryFn: () => api.getOutfit(id), staleTime: STALE });
}

const GENERATED_KEY = ['outfits', 'generated'];

/** Results of the last generation on the Generate tab (kept in the query cache). */
export function useGeneratedOutfits() {
  const qc = useQueryClient();
  return useQuery({
    queryKey: GENERATED_KEY,
    queryFn: () => qc.getQueryData<Outfit[]>(GENERATED_KEY) ?? [],
    enabled: false,
    gcTime: Infinity,
  }).data;
}

export function useGenerate() {
  const qc = useQueryClient();
  return useMutation({
    // Callers report errors: "generate more" expects one and retries.
    meta: { silent: true },
    mutationFn: (dto: GenerateOutfitDto) => api.generateOutfits(dto),
    onSuccess: (outfits) => {
      qc.setQueryData(GENERATED_KEY, outfits);
      outfits.forEach((o) => qc.setQueryData(['outfit', o.id], o));
      return Promise.all(
        [['outfits', 'list'], ['outfits', 'infinite'], ['subscription']].map((queryKey) =>
          qc.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

export function useRegenerate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => api.regenerateForItem(itemId),
    // Not ['outfits', 'today']: refetching that key could spend the daily quota.
    onSuccess: () =>
      Promise.all(
        [['outfits', 'list'], ['outfits', 'infinite']].map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  });
}

// ---------- optimistic updates ----------

/** Applies `change` to one outfit in every cached shape; null removes it from lists. */
function patchCached(data: unknown, id: string, change: (o: Outfit) => Outfit | null): unknown {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return (data as Outfit[]).flatMap((o) => (o.id === id ? (change(o) ?? []) : o));
  }
  const d = data as { pages?: unknown[]; items?: Outfit[]; id?: string };
  if (d.pages) return { ...d, pages: d.pages.map((p) => patchCached(p, id, change)) };
  if (d.id === id) return change(data as Outfit) ?? data;
  // A list page (has total); a single outfit also has `items`, but those are not outfits.
  if ('total' in d && d.items) return { ...d, items: patchCached(d.items, id, change) };
  return data;
}

async function optimisticPatch(qc: QueryClient, id: string, change: (o: Outfit) => Outfit | null) {
  const keys = [['outfits'], ['outfit', id]];
  await Promise.all(keys.map((queryKey) => qc.cancelQueries({ queryKey })));
  const previous: [QueryKey, unknown][] = keys.flatMap((queryKey) => qc.getQueriesData({ queryKey }));
  previous.forEach(([key, data]) => qc.setQueryData(key, patchCached(data, id, change)));
  return { previous };
}

function useOutfitMutation<V extends { id: string }>(
  mutationFn: (v: V) => Promise<unknown>,
  change: (o: Outfit, v: V) => Outfit | null,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: (v: V) => optimisticPatch(qc, v.id, (o) => change(o, v)),
    onError: (_e, _v, context) => {
      context?.previous.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: (_d, _e, v) =>
      Promise.all(
        [['outfits', 'list'], ['outfits', 'infinite'], ['outfit', v.id]].map((queryKey) =>
          qc.invalidateQueries({ queryKey }),
        ),
      ),
  });
}

export const useToggleFavorite = () =>
  useOutfitMutation(
    ({ id }: { id: string }) => api.toggleFavorite(id),
    (o) => ({ ...o, isFavorite: !o.isFavorite }),
  );

export const useRateOutfit = () =>
  useOutfitMutation(
    ({ id, rating }: { id: string; rating: number }) => api.rateOutfit(id, rating),
    (o, { rating }) => ({ ...o, userRating: rating }),
  );

export const useArchiveOutfit = () =>
  useOutfitMutation(({ id }: { id: string }) => api.archiveOutfit(id), () => null);

/**
 * The backend has no "daily suggestions" endpoint. Today's outfits are the DAILY on-demand
 * outfits created today (UTC, like the quota); if none exist yet, they are generated once.
 * Refreshing generates a new set and uses one unit of the daily quota.
 */
export function useTodayOutfits(season: Season, enabled: boolean) {
  const qc = useQueryClient();
  const day = new Date().toISOString().slice(0, 10);
  const key = ['outfits', 'today', day, season];
  const generate = () => api.generateOutfits({ occasion: 'DAILY', season, count: 3 });

  const query = useQuery({
    queryKey: key,
    queryFn: async () => {
      const recent = await api.listOutfits({ generationType: 'ON_DEMAND', occasion: 'DAILY', limit: 20 });
      const today = recent.items.filter((o) => o.createdAt.startsWith(day) && o.season === season);
      return today.length ? today.slice(0, 3) : generate();
    },
    enabled,
    staleTime: Infinity,
    retry: false, // a retry could spend quota twice
  });

  const refresh = useMutation({
    mutationFn: generate,
    onSuccess: (outfits) => {
      qc.setQueryData(key, outfits);
      return Promise.all(
        [['outfits', 'list'], ['outfits', 'infinite'], ['subscription']].map((queryKey) =>
          qc.invalidateQueries({ queryKey }),
        ),
      );
    },
  });

  return { ...query, refresh };
}
