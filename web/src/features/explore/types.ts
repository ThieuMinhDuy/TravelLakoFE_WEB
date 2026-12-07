import type { PlaceType, PlaceUnion } from '../../types/place';
import type { ReviewItemType } from '../../types/review';

type WithExploreKind<T> = T extends PlaceUnion
  ? Omit<T, 'city'> & { city: PlaceUnion['city'] | null; kind: PlaceType }
  : never;
export type ExplorePlace = WithExploreKind<PlaceUnion>;
export interface ExploreFilters {
  type: PlaceType | 'all';
  search: string;
  city: string;
  minPrice: string;
  maxPrice: string;
  stars: string;
  cuisineType: string;
  minRating: string;
  sort: ExploreSort;
  page: number;
}
export type ExploreSort = 'recommended' | 'rating_desc' | 'reviews_desc' | 'price_asc' | 'price_desc';
export interface ExploreSortOption {
  value: ExploreSort;
  label: string;
}
export interface ExploreAppliedFilters {
  city?: string;
  search?: string;
  stars?: number;
  cuisineType?: string;
  minPrice?: number;
  maxPrice?: number;
  minFee?: number;
  maxFee?: number;
  minRating?: number;
}
export interface ExplorePlacePage {
  total: number;
  places: ExplorePlace[];
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  sort: ExploreSort;
  appliedFilters: ExploreAppliedFilters;
  availableSorts: ExploreSortOption[];
}
export interface ExploreCategory {
  kind: PlaceType;
  label: string;
  total: number;
  browsePath: string;
}
export interface ExploreHome {
  selectedCity: { _id: string; name: string; image?: string; description?: string } | null;
  limit: number;
  totals: { places: number; reviewedPlaces: number };
  categories: ExploreCategory[];
  topRated: { total: number; places: ExplorePlace[]; browsePath: string };
  sections: Array<ExploreCategory & { places: ExplorePlace[] }>;
}
export interface ExploreDetail {
  place: ExplorePlace;
  presentation: {
    categoryLabel: string;
    price: {
      amount: number | null;
      currency: 'VND';
      unit: 'night' | 'ticket' | 'reference';
      unitLabel: string;
      label: string;
      isFree: boolean;
    };
    mapUrl: string | null;
    directionsUrl: string | null;
    sharePath: string;
    browsePath: string;
  };
}
export interface Favorite {
  _id: string;
  itemType: ReviewItemType;
  itemId: PlaceUnion | string | null;
}
export interface ExploreReview {
  _id: string;
  user: string | { _id?: string; name?: string; avatar?: string } | null;
  itemType: ReviewItemType;
  itemId: string | { _id: string; name?: string } | null;
  rating: number;
  comment?: string;
  createdAt?: string;
}
