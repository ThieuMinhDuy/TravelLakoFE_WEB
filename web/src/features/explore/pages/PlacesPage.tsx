import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Compass, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCities, usePlaces } from '../hooks/useExploreQueries';
import { useDebounce } from '../../../hooks/useDebounce';
import {
  ExploreFrame,
  PageHeading,
  Pagination,
  Status,
} from '../components/ExploreUI';
import { PlaceGrid } from '../components/PlaceGrid';
import {
  KIND_LABELS,
  messageOf,
  parseFilters,
  PLACE_KINDS,
  updateFilters,
} from '../utils';
import type { ExploreFilters } from '../types';

export function PlacesPage() {
  const [params, setParams] = useSearchParams();
  const [showStickySearch, setShowStickySearch] = useState(false);
  useEffect(() => {
    const updateStickySearch = () => setShowStickySearch(window.scrollY > 260);
    updateStickySearch();
    window.addEventListener('scroll', updateStickySearch, { passive: true });
    return () => window.removeEventListener('scroll', updateStickySearch);
  }, []);
  const filters = parseFilters(params);
  const keyword = useDebounce(filters.search, 350);
  const criteria = { ...filters, search: keyword };
  const invalidRange =
    filters.minPrice !== '' &&
    filters.maxPrice !== '' &&
    Number(filters.minPrice) > Number(filters.maxPrice);
  const query = usePlaces(criteria, !invalidRange);
  const cities = useCities();
  const change = (patch: Partial<ExploreFilters>, replace = false) =>
    setParams((current) => updateFilters(current, patch), { replace });
  useEffect(() => {
    if (!query.isSuccess) return;
    const lastPage = Math.max(1, query.data.totalPages);
    if (filters.page > lastPage)
      setParams((current) => updateFilters(current, { page: lastPage }), { replace: true });
  }, [filters.page, query.data, query.isSuccess, setParams]);
  const busy = query.isPending || keyword !== filters.search;
  return (
    <ExploreFrame>
      {showStickySearch && (
        <form
          className="explore-sticky-search"
          onSubmit={(event) => event.preventDefault()}
          aria-label="Tìm kiếm nhanh"
        >
          <label>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={params.get('search') ?? ''}
              onChange={(e) => change({ search: e.target.value }, true)}
              placeholder="Bạn muốn đi đâu?"
              aria-label="Tên địa điểm"
            />
          </label>
          <label>
            <MapPin size={17} aria-hidden="true" />
            <select value={filters.city} onChange={(e) => change({ city: e.target.value })} aria-label="Thành phố">
              <option value="">Tất cả thành phố</option>
              {cities.data?.map((c) => (
                <option value={c._id} key={c._id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
            <Compass size={17} aria-hidden="true" />
            <select value={filters.type} onChange={(e) => change({ type: e.target.value as ExploreFilters['type'] })} aria-label="Loại địa điểm">
              <option value="all">Tất cả loại hình</option>
              {PLACE_KINDS.map((type) => (
                <option key={type} value={type}>{KIND_LABELS[type]}</option>
              ))}
            </select>
          </label>
          <button className="explore-button" type="submit">
            <Search size={17} aria-hidden="true" /> Tìm kiếm
          </button>
        </form>
      )}
      <div className="explore-container">
        <nav className="explore-breadcrumb" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <span>Khám phá địa điểm</span>
        </nav>
        <PageHeading
          eyebrow="Tìm một trải nghiệm mới"
          title="Đi đâu trong chuyến đi này?"
          description="Tìm điểm tham quan, nơi nghỉ, nhà hàng và quán cà phê phù hợp với bạn."
        />
        <div className="explore-directory">
          <aside className="explore-filters" aria-label="Bộ lọc địa điểm">
            <div className="explore-filter-heading">
              <h2>
                <SlidersHorizontal size={18} />
                Bộ lọc
              </h2>
              <button type="button" onClick={() => setParams({})}>
                <X size={14} /> Xóa lọc
              </button>
            </div>
            <label>
              Từ khóa
              <div className="explore-input-icon">
                <Search size={16} />
                <input
                  type="search"
                  aria-label="Từ khóa địa điểm"
                  placeholder="Bạn đang tìm nơi nào?"
                  value={params.get('search') ?? ''}
                  onChange={(e) => change({ search: e.target.value }, true)}
                />
              </div>
            </label>
            <label>
              Thành phố
              <select
                aria-label="Lọc theo thành phố"
                value={filters.city}
                onChange={(e) => change({ city: e.target.value })}
              >
                <option value="">Tất cả thành phố</option>
                {cities.data?.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            {cities.isError && (
              <p className="explore-error">
                Chưa tải được bộ chọn thành phố.{' '}
                <button type="button" onClick={() => void cities.refetch()}>
                  Thử lại
                </button>
              </p>
            )}
            <fieldset>
              <legend>Loại trải nghiệm</legend>
              {(['all', ...PLACE_KINDS] as const).map((type) => (
                <label className="explore-radio" key={type}>
                  <input
                    type="radio"
                    name="explore-type"
                    value={type}
                    checked={filters.type === type}
                    onChange={() => change({ type })}
                  />
                  {type === 'all' ? 'Tất cả loại hình' : KIND_LABELS[type]}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>
                {filters.type === 'attraction'
                  ? 'Giá vé (VNĐ)'
                  : filters.type === 'hotel'
                    ? 'Giá phòng / đêm (VNĐ)'
                    : 'Giá tham khảo (VNĐ)'}
              </legend>
              <div className="explore-price-inputs">
                <label>
                  <span>Từ</span>
                  <input
                    aria-label="Giá thấp nhất"
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="0"
                    value={params.get('minPrice') ?? ''}
                    onChange={(e) => change({ minPrice: e.target.value }, true)}
                  />
                </label>
                <label>
                  <span>Đến</span>
                  <input
                    aria-label="Giá cao nhất"
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="Không giới hạn"
                    value={params.get('maxPrice') ?? ''}
                    onChange={(e) => change({ maxPrice: e.target.value }, true)}
                  />
                </label>
              </div>
            </fieldset>
            {invalidRange && (
              <p role="alert" className="explore-error">
                Giá thấp nhất phải nhỏ hơn hoặc bằng giá cao nhất.
              </p>
            )}
            {(filters.type === 'hotel' || filters.type === 'all') && (
              <label>
                Hạng sao khách sạn
                <select
                  aria-label="Hạng sao khách sạn"
                  value={filters.stars}
                  onChange={(e) => change({ stars: e.target.value })}
                >
                  <option value="">Tất cả hạng sao</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} sao
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(filters.type === 'restaurant' || filters.type === 'all') && (
              <label>
                Loại ẩm thực
                <input
                  aria-label="Loại ẩm thực"
                  value={params.get('cuisineType') ?? ''}
                  placeholder="Ví dụ: Việt Nam"
                  onChange={(e) =>
                    change({ cuisineType: e.target.value }, true)
                  }
                />
              </label>
            )}
          </aside>
          <section className="explore-results" aria-label="Kết quả tìm kiếm">
            <div className="explore-results-bar">
              <p aria-live="polite">
                {query.isError || invalidRange ? (
                  'Kết quả tìm kiếm'
                ) : busy ? (
                  'Đang tìm địa điểm…'
                ) : (
                  <>
                    <strong>{query.data?.total ?? 0}</strong> địa điểm phù hợp
                  </>
                )}
              </p>
              <div className="explore-results-controls">
                <label>
                  <span>Sắp xếp</span>
                  <select
                    aria-label="Sắp xếp địa điểm"
                    value={filters.sort}
                    onChange={(e) => change({ sort: e.target.value as ExploreFilters['sort'] })}
                  >
                    {(query.data?.availableSorts ?? [
                      { value: 'recommended', label: 'Đề xuất' },
                      { value: 'rating_desc', label: 'Đánh giá cao' },
                      { value: 'reviews_desc', label: 'Nhiều đánh giá' },
                      ...(filters.type === 'all' ? [] : [
                        { value: 'price_asc', label: 'Giá thấp đến cao' },
                        { value: 'price_desc', label: 'Giá cao đến thấp' },
                      ]),
                    ]).map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Đánh giá từ</span>
                  <select
                    aria-label="Điểm đánh giá tối thiểu"
                    value={filters.minRating}
                    onChange={(e) => change({ minRating: e.target.value })}
                  >
                    <option value="">Tất cả</option>
                    <option value="3">3.0 sao</option>
                    <option value="4">4.0 sao</option>
                    <option value="4.5">4.5 sao</option>
                  </select>
                </label>
                <span>
                  {filters.type === 'all' ? 'Tất cả trải nghiệm' : KIND_LABELS[filters.type]}
                </span>
              </div>
            </div>
            {invalidRange ? (
              <Status
                title="Kiểm tra lại khoảng giá"
                description="Điều chỉnh giá từ và đến để tiếp tục tìm kiếm."
              />
            ) : busy ? (
              <PlaceGrid loading places={[]} />
            ) : query.isError ? (
              <Status
                title="Chưa tải được địa điểm"
                description={messageOf(query.error)}
                retry={() => void query.refetch()}
              />
            ) : query.data?.total ? (
              <>
                <PlaceGrid loading={false} places={query.data.places} />
                <Pagination
                  page={query.data.page}
                  totalPages={query.data.totalPages}
                  onChange={(page) => change({ page })}
                />
              </>
            ) : (
              <Status
                title="Chưa tìm thấy điểm dừng chân phù hợp"
                description="Thử đổi từ khóa hoặc bộ lọc. Nếu chưa có nội dung, hãy quay lại sau khi các địa điểm được cập nhật."
              >
                <button
                  className="explore-button explore-button--outline"
                  type="button"
                  onClick={() => setParams({})}
                >
                  Xóa bộ lọc
                </button>
              </Status>
            )}
          </section>
        </div>
      </div>
    </ExploreFrame>
  );
}
