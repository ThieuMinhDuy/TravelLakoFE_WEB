import { cityService } from '../../../services/cityService';
import { favoriteService } from '../../../services/favoriteService';
import { reviewService } from '../../../services/reviewService';
import type { PlaceType, PlaceUnion } from '../../../types/place';
import type { ExploreDetail, ExploreFilters, ExploreHome, ExplorePlace, ExplorePlacePage, ExploreReview } from '../types';
import { PLACE_KINDS, toItemType } from '../utils';
import { exploreService } from './exploreService';

/** Public city/review lists may be bare arrays or wrapped in a named envelope. */
export function readList<T>(data: unknown, key: string): T[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && key in data
      ? (data as Record<string, unknown>)[key]
      : null;
  if (!Array.isArray(items)) throw new Error('Dữ liệu danh sách từ máy chủ không đúng định dạng.');
  return items as T[];
}

function readPlacePage(data: unknown, type: PlaceType | 'all'): ExplorePlacePage {
  if (!data || typeof data !== 'object') throw new Error('Máy chủ chưa trả về danh sách địa điểm hợp lệ.');
  const page = data as Partial<ExplorePlacePage>;
  if (
    !Array.isArray(page.places) || typeof page.total !== 'number' ||
    typeof page.page !== 'number' || typeof page.limit !== 'number' ||
    typeof page.totalPages !== 'number' || typeof page.hasNextPage !== 'boolean' ||
    typeof page.hasPreviousPage !== 'boolean' || typeof page.sort !== 'string' ||
    !page.appliedFilters || typeof page.appliedFilters !== 'object' ||
    !Array.isArray(page.availableSorts)
  ) throw new Error('Máy chủ trả phân trang địa điểm không đúng định dạng.');

  const places = page.places.map((item) => {
    if (!item || typeof item !== 'object' || typeof item._id !== 'string' || typeof item.name !== 'string')
      throw new Error('Máy chủ trả về địa điểm không hợp lệ.');
    const kind = 'kind' in item && PLACE_KINDS.includes(item.kind as PlaceType)
      ? item.kind as PlaceType
      : type === 'all' ? null : type;
    if (!kind) throw new Error('Máy chủ chưa trả về loại địa điểm hợp lệ.');
    return { ...(item as PlaceUnion), kind, city: item.city ?? null } as ExplorePlace;
  });
  return { ...page, places } as ExplorePlacePage;
}

function readHome(data: unknown): ExploreHome {
  if (!data || typeof data !== 'object' || !Array.isArray((data as ExploreHome).categories) || !Array.isArray((data as ExploreHome).sections))
    throw new Error('Máy chủ trả dữ liệu trang chủ Explore không đúng định dạng.');
  return data as ExploreHome;
}

function readDetail(data: unknown): ExploreDetail {
  if (!data || typeof data !== 'object') throw new Error('Máy chủ chưa trả thông tin chi tiết địa điểm.');
  const detail = data as Partial<ExploreDetail>;
  if (
    !detail.place || typeof detail.place._id !== 'string' ||
    typeof detail.place.name !== 'string' || !detail.presentation ||
    typeof detail.presentation.categoryLabel !== 'string' ||
    typeof detail.presentation.price?.label !== 'string' ||
    typeof detail.presentation.price?.unitLabel !== 'string' ||
    typeof detail.presentation.sharePath !== 'string' ||
    typeof detail.presentation.browsePath !== 'string'
  ) throw new Error('Máy chủ trả chi tiết địa điểm không đúng định dạng.');
  return detail as ExploreDetail;
}

export function placeQuery(kind: PlaceType, filters: ExploreFilters) {
  return {
    city: filters.city || undefined,
    search: filters.search || undefined,
    ...(kind === 'attraction'
      ? { minFee: filters.minPrice || undefined, maxFee: filters.maxPrice || undefined }
      : { minPrice: filters.minPrice || undefined, maxPrice: filters.maxPrice || undefined }),
    ...(kind === 'hotel' ? { stars: filters.stars || undefined } : {}),
    ...(kind === 'restaurant' ? { cuisineType: filters.cuisineType || undefined } : {}),
    minRating: filters.minRating || undefined,
    sort: filters.sort,
  };
}

function listParams(filters: ExploreFilters, limit: number) {
  const perType = filters.type === 'all'
    ? {
        city: filters.city || undefined,
        search: filters.search || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        minFee: filters.minPrice || undefined,
        maxFee: filters.maxPrice || undefined,
        stars: filters.stars || undefined,
        cuisineType: filters.cuisineType || undefined,
        minRating: filters.minRating || undefined,
        sort: filters.sort,
      }
    : placeQuery(filters.type, filters);
  return {
    ...perType,
    page: filters.page,
    limit,
  };
}

export const exploreApi = {
  city: cityService.getCity,
  home: async (city = '', limit = 6, signal?: AbortSignal) =>
    readHome(await exploreService.getHome(city, limit, signal)),
  places: async (filters: ExploreFilters, limit = 12, signal?: AbortSignal) =>
    readPlacePage(
      await exploreService.getPlaces(filters.type, listParams(filters, limit), signal),
      filters.type,
    ),
  place: async (kind: PlaceType, id: string, signal?: AbortSignal) =>
    readDetail(await exploreService.getDetail(kind, id, signal)),
  reviews: async (kind: PlaceType, id: string, signal?: AbortSignal) =>
    readList<ExploreReview>(await reviewService.getForPlace(toItemType(kind), id, signal), 'reviews'),
  addReview: (kind: PlaceType, itemId: string, rating: number, comment: string) =>
    reviewService.addReview({ itemType: toItemType(kind), itemId, rating, comment }),
  deleteReview: reviewService.deleteMyReview,
  addFavorite: (kind: PlaceType, itemId: string) =>
    favoriteService.addFavorite({ itemType: toItemType(kind), itemId }),
  deleteFavorite: favoriteService.removeFavorite,
};
