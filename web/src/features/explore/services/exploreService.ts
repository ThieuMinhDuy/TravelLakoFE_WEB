import { apiClient } from '../../../services/apiClient';
import type { ExploreDetail, ExploreHome, ExplorePlacePage } from '../types';

export const exploreService = {
  getHome: async (city?: string, limit = 6, signal?: AbortSignal) =>
    (await apiClient.get<ExploreHome>('/explore/home', {
      params: { city: city || undefined, limit },
      signal,
    })).data,

  getPlaces: async (
    type: string,
    params: Record<string, string | number | undefined>,
    signal?: AbortSignal,
  ) =>
    (await apiClient.get<ExplorePlacePage>(`/explore/places/${type}`, {
      params,
      signal,
    })).data,

  getDetail: async (type: string, id: string, signal?: AbortSignal) =>
    (await apiClient.get<ExploreDetail>(
      `/explore/places/${type}/${encodeURIComponent(id)}`,
      { signal },
    )).data,
};
