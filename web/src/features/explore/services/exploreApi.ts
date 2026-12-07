import { placeService } from '../../../services/placeService';
import { cityService } from '../../../services/cityService';
import { favoriteService } from '../../../services/favoriteService';
import { reviewService } from '../../../services/reviewService';
import type { PaginatedPlaceListResponse, PlaceType, PlaceUnion } from '../../../types/place';
import type {
  ExploreFilters,
  ExplorePlace,
  ExploreReview,
} from '../types';
import { PLACE_KINDS, toItemType } from '../utils';

/** Public lists use envelopes; admin city/review lists are bare arrays in Swagger. */
export function readList<T>(data: unknown, key: string): T[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && key in data
      ? (data as Record<string, unknown>)[key]
      : null;
  if (
    !Array.isArray(items) ||
    items.some(
      (item: unknown) =>
        !item ||
        typeof item !== 'object' ||
        !('_id' in item) ||
        typeof item._id !== 'string',
    )
  )
    throw new Error('Dữ liệu danh sách từ máy chủ không đúng định dạng.');
  return items as T[];
}
function readPlace(data: unknown, kind: PlaceType): ExplorePlace {
  const candidate =
    data && typeof data === 'object' && 'place' in data
      ? (data as { place: unknown }).place
      : data;
  if (
    !candidate ||
    typeof candidate !== 'object' ||
    !('_id' in candidate) ||
    typeof candidate._id !== 'string' ||
    !('name' in candidate) ||
    typeof candidate.name !== 'string'
  )
    throw new Error('Máy chủ chưa trả về thông tin địa điểm hợp lệ.');
  return { ...(candidate as PlaceUnion), kind };
}
export function placeQuery(kind: PlaceType, filters: ExploreFilters) {
  return {
    city: filters.city || undefined,
    search: filters.search || undefined,
    ...(kind === 'attraction'
      ? {
          minFee: filters.minPrice || undefined,
          maxFee: filters.maxPrice || undefined,
        }
      : {
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
        }),
    ...(kind === 'hotel' ? { stars: filters.stars || undefined } : {}),
    ...(kind === 'restaurant'
      ? { cuisineType: filters.cuisineType || undefined }
      : {}),
  };
}
function allPlacesQuery(filters: ExploreFilters, limit: number) {
  return {
    city: filters.city || undefined,
    search: filters.search || undefined,
    minPrice: filters.minPrice || undefined,
    maxPrice: filters.maxPrice || undefined,
    // API dùng khoảng fee riêng cho attraction, còn 3 loại kia dùng khoảng price.
    minFee: filters.minPrice || undefined,
    maxFee: filters.maxPrice || undefined,
    stars: filters.stars || undefined,
    cuisineType: filters.cuisineType || undefined,
    page: filters.page,
    limit,
  };
}
function readPlacePage<T extends { _id: string }>(data: unknown): PaginatedPlaceListResponse<T> {
  if (!data || typeof data !== 'object')
    throw new Error('Máy chủ chưa trả về danh sách địa điểm hợp lệ.');
  const page = data as Partial<PaginatedPlaceListResponse<T>>;
  if (
    !Array.isArray(page.places) ||
    typeof page.total !== 'number' ||
    typeof page.page !== 'number' ||
    typeof page.limit !== 'number' ||
    typeof page.totalPages !== 'number' ||
    typeof page.hasNextPage !== 'boolean' ||
    typeof page.hasPreviousPage !== 'boolean' ||
    page.places.some((place) => !place || typeof place !== 'object' || typeof place._id !== 'string')
  )
    throw new Error('Máy chủ trả phân trang địa điểm không đúng định dạng.');
  return page as PaginatedPlaceListResponse<T>;
}
export const exploreApi = {
  city: cityService.getCity,
  places: async (
    filters: ExploreFilters,
    limit = 12,
    signal?: AbortSignal,
  ) => {
    if (filters.type === 'all') {
      const response = readPlacePage<ExplorePlace>(
        await placeService.getAllPlaces(allPlacesQuery(filters, limit), signal),
      );
      if (response.places.some((place) => !PLACE_KINDS.includes(place.kind)))
        throw new Error('Máy chủ trả về loại địa điểm không hợp lệ.');
      return response;
    }

    const kind = filters.type;
    const response = readPlacePage<PlaceUnion>(
      await placeService.getPlaces(
        kind,
        { ...placeQuery(kind, filters), page: filters.page, limit },
        signal,
      ),
    );
    return {
      ...response,
      places: response.places.map(
        (place): ExplorePlace => ({ ...place, kind }),
      ),
    };
  },
  place: async (kind: PlaceType, id: string, signal?: AbortSignal) =>
    readPlace(await placeService.getPlace(kind, id, signal), kind),
  reviews: async (kind: PlaceType, id: string, signal?: AbortSignal) =>
    readList<ExploreReview>(await reviewService.getForPlace(toItemType(kind), id, signal), 'reviews'),
  addReview: (kind: PlaceType, itemId: string, rating: number, comment: string) =>
    reviewService.addReview({ itemType: toItemType(kind), itemId, rating, comment }),
  deleteReview: reviewService.deleteMyReview,
  addFavorite: (kind: PlaceType, itemId: string) =>
    favoriteService.addFavorite({ itemType: toItemType(kind), itemId }),
  deleteFavorite: favoriteService.removeFavorite,
};
