import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, MapPin, Share2, Star } from 'lucide-react';
import { toast } from 'sonner';
import { exploreApi } from '../services/exploreApi';
import { queryKeys } from '../../../lib/queryKeys';
import {
  CardSkeletons,
  ExploreFrame,
  Rating,
  Status,
} from '../components/ExploreUI';
import { FavoriteButton } from '../components/FavoriteButton';
import { PlaceGallery } from '../components/PlaceGallery';
import { ReviewSection } from '../components/ReviewSection';
import {
  isPlaceKind,
  messageOf,
  validCoordinates,
} from '../utils';

const PlaceMap = lazy(() => import('../components/PlaceMap'));
export function PlaceDetailPage() {
  const { type = '', id = '' } = useParams();
  const valid = isPlaceKind(type);
  const kind = valid ? type : 'attraction';
  const query = useQuery({
    queryKey: queryKeys.places.exploreDetail(kind, id),
    queryFn: ({ signal }) => exploreApi.place(kind, id, signal),
    enabled: valid && !!id,
  });
  if (!valid)
    return (
      <ExploreFrame>
        <div className="explore-container">
          <Status title="Loại địa điểm không hợp lệ" />
          <Link to="/places" className="explore-text-link">
            ← Về trang khám phá
          </Link>
        </div>
      </ExploreFrame>
    );
  if (query.isPending)
    return (
      <ExploreFrame>
        <div className="explore-container">
          <CardSkeletons />
        </div>
      </ExploreFrame>
    );
  if (query.isError || !query.data)
    return (
      <ExploreFrame>
        <div className="explore-container">
          <Status
            title="Chưa xem được địa điểm này"
            description={messageOf(query.error)}
            retry={() => void query.refetch()}
          />
          <Link to="/places" className="explore-text-link">
            ← Tìm một địa điểm khác
          </Link>
        </div>
      </ExploreFrame>
    );
  const place = query.data.place;
  const presentation = query.data.presentation;
  const price = presentation.price.amount === null
    ? 'Chưa có giá'
    : presentation.price.isFree
      ? 'Miễn phí'
      : new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: presentation.price.currency,
          maximumFractionDigits: 0,
        }).format(presentation.price.amount);
  const coordinates = validCoordinates(place.coordinates)
    ? place.coordinates
    : null;
  const share = async () => {
    const url = new URL(presentation.sharePath, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: place.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Đã sao chép liên kết địa điểm.');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        toast.success('Đã sao chép liên kết địa điểm.');
      } catch {
        toast.error('Không thể chia sẻ liên kết lúc này.');
      }
    }
  };
  return (
    <ExploreFrame>
      <div className="explore-container">
        <nav className="explore-breadcrumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to={presentation.browsePath}>{presentation.categoryLabel}</Link>
          <span>/</span>
          <span>{place.name}</span>
        </nav>
        <div className="explore-detail-heading">
          <div>
            <p className="explore-eyebrow">{presentation.categoryLabel}</p>
            <h1>{place.name}</h1>
            <div className="explore-detail-meta">
              <Rating value={place.rating} count={place.numReviews} />
              {place.address && (
                <span>
                  <MapPin size={16} />
                  {place.address}
                </span>
              )}
            </div>
          </div>
          <div className="explore-detail-actions">
            <button type="button" className="explore-button explore-button--outline" onClick={() => void share()}>
              <Share2 size={16} /> Chia sẻ
            </button>
            <FavoriteButton kind={kind} itemId={id} withLabel />
          </div>
        </div>
        <div className="explore-detail-layout">
          <div>
            <PlaceGallery key={id} images={place.images} name={place.name} />
            <section className="explore-section explore-description">
              <p className="explore-eyebrow">Tìm hiểu trước khi đến</p>
              <h2>Về {place.name}</h2>
              <p>
                {place.description ||
                  'Thông tin giới thiệu địa điểm đang được cập nhật.'}
              </p>
              {kind === 'restaurant' &&
                'cuisineType' in place &&
                place.cuisineType && (
                  <p>
                    <strong>Loại ẩm thực:</strong> {place.cuisineType}
                  </p>
                )}
              {kind === 'hotel' && 'stars' in place && place.stars && (
                <p className="explore-rating">
                  <Star size={16} /> Khách sạn {place.stars} sao
                </p>
              )}
            </section>
            <ReviewSection key={`${kind}-${id}`} kind={kind} itemId={id} />
          </div>
          <aside className="explore-detail-sidebar">
            <div className="explore-detail-summary">
              <span className="explore-eyebrow">
                {kind === 'hotel'
                  ? 'Giá phòng tham khảo'
                  : kind === 'attraction'
                    ? 'Giá vé tham khảo'
                    : 'Chi phí tham khảo'}
              </span>
              <strong>{price}</strong>
              {!presentation.price.isFree && presentation.price.unitLabel && <small>{presentation.price.unitLabel}</small>}
              <p>
                Mức giá tham khảo do địa điểm cung cấp. Chi phí thực tế có thể
                thay đổi.
              </p>
              <FavoriteButton kind={kind} itemId={id} withLabel />
              <a href="#reviews" className="explore-text-link">
                Đọc trải nghiệm từ cộng đồng →
              </a>
            </div>
            <section className="explore-location">
              <h2>Vị trí địa điểm</h2>
              {place.address && (
                <p>
                  <MapPin size={16} />
                  {place.address}
                </p>
              )}
              {coordinates ? (
                <>
                  <Suspense
                    fallback={
                      <div className="explore-map-placeholder" role="status">
                        Đang tải bản đồ…
                      </div>
                    }
                  >
                    <PlaceMap
                      key={`${coordinates.lat},${coordinates.lng}`}
                      {...coordinates}
                      name={place.name}
                    />
                  </Suspense>
                </>
              ) : (
                <p className="explore-muted">
                  Địa điểm chưa cập nhật tọa độ bản đồ.
                </p>
              )}
              {(presentation.mapUrl || presentation.directionsUrl) && (
                <div className="explore-location-links">
                  {presentation.mapUrl && (
                    <a className="explore-text-link" href={presentation.mapUrl} target="_blank" rel="noopener noreferrer">
                      Mở bản đồ <ExternalLink size={14} />
                    </a>
                  )}
                  {presentation.directionsUrl && (
                    <a className="explore-text-link" href={presentation.directionsUrl} target="_blank" rel="noopener noreferrer">
                      Chỉ đường <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </ExploreFrame>
  );
}
