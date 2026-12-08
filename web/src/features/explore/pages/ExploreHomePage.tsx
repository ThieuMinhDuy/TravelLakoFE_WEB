import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Coffee,
  Compass,
  MapPin,
  Search,
  Utensils,
} from 'lucide-react';
import { travelImages } from '../../../assets/travel';
import { useCities, useExploreHome } from '../hooks/useExploreQueries';
import {
  CardSkeletons,
  CityCard,
  ExploreFrame,
  PlaceCard,
  Status,
} from '../components/ExploreUI';
import { messageOf } from '../utils';

const categories = [
  {
    kind: 'attraction',
    label: 'Điểm tham quan',
    icon: Compass,
    text: 'Những nơi đáng để dừng chân',
  },
  {
    kind: 'hotel',
    label: 'Khách sạn',
    icon: Building2,
    text: 'Tìm chốn nghỉ cho hành trình',
  },
  {
    kind: 'restaurant',
    label: 'Nhà hàng',
    icon: Utensils,
    text: 'Khám phá hương vị địa phương',
  },
  {
    kind: 'cafe',
    label: 'Quán cà phê',
    icon: Coffee,
    text: 'Chậm lại bên một tách cà phê',
  },
];
export function ExploreHomePage() {
  const cities = useCities();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [city, setCity] = useState('');
  const [kind, setKind] = useState('');
  const home = useExploreHome(city, 6);
  const [showStickySearch, setShowStickySearch] = useState(false);
  useEffect(() => {
    let visible = false;
    const updateStickySearch = () => {
      const next = window.scrollY > 260;
      if (next !== visible) {
        visible = next;
        setShowStickySearch(next);
      }
    };
    updateStickySearch();
    window.addEventListener('scroll', updateStickySearch, { passive: true });
    return () => window.removeEventListener('scroll', updateStickySearch);
  }, []);
  const search = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('search', keyword.trim());
    if (city) params.set('city', city);
    if (kind) params.set('type', kind);
    navigate(`/places${params.size ? `?${params}` : ''}`);
  };
  return (
    <ExploreFrame>
      {showStickySearch && (
        <form className="explore-sticky-search" onSubmit={search} aria-label="Tìm kiếm nhanh">
          <label>
            <Search size={18} aria-hidden="true" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Bạn muốn đi đâu?"
              aria-label="Tên địa điểm"
            />
          </label>
          <label>
            <MapPin size={17} aria-hidden="true" />
            <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Thành phố">
              <option value="">Tất cả thành phố</option>
              {cities.data?.map((c) => (
                <option value={c._id} key={c._id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
            <Compass size={17} aria-hidden="true" />
            <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Loại địa điểm">
              <option value="">Tất cả loại hình</option>
              {categories.map((c) => (
                <option key={c.kind} value={c.kind}>{c.label}</option>
              ))}
            </select>
          </label>
          <button className="explore-button" type="submit">
            <Search size={17} aria-hidden="true" /> Tìm kiếm
          </button>
        </form>
      )}
      <section
        className="explore-hero"
        style={{
          backgroundImage: `linear-gradient(180deg,rgba(10,27,36,.28),rgba(10,27,36,.36)),url("${travelImages.haLong.src}")`,
        }}
      >
        <div className="explore-hero-copy">
          <p className="explore-eyebrow">TRIPMATE · HÀNH TRÌNH CỦA BẠN</p>
          <h1>Tận hưởng từng khoảnh khắc!</h1>
          <p>
            Đi xa hơn, khám phá nhiều hơn. Bắt đầu chuyến đi Việt Nam theo cách
            của riêng bạn.
          </p>
        </div>
        <form
          className="explore-search-widget"
          onSubmit={search}
          aria-label="Tìm địa điểm du lịch"
        >
          <div className="explore-search-widget-tab">
            <Compass size={17} /> Khám phá điểm đến
          </div>
          <div className="explore-search-widget-fields">
            <label>
              <span>
                <Search size={16} />
                Bạn muốn đi đâu?
              </span>
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tên địa điểm…"
                aria-label="Tên địa điểm"
              />
            </label>
            <label>
              <span>
                <MapPin size={16} />
                Thành phố
              </span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Thành phố"
              >
                <option value="">Tất cả thành phố</option>
                {cities.data?.map((c) => (
                  <option value={c._id} key={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>
                <Compass size={16} />
                Trải nghiệm
              </span>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                aria-label="Loại địa điểm"
              >
                <option value="">Tất cả loại hình</option>
                {categories.map((c) => (
                  <option key={c.kind} value={c.kind}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <button className="explore-button" type="submit">
              <Search size={19} />
              Tìm kiếm
            </button>
          </div>
        </form>
        <span className="explore-hero-caption">
          <MapPin size={13} /> Vịnh Hạ Long, Việt Nam
        </span>
      </section>
      <div className="explore-container">
        {home.isPending ? (
          <section className="explore-categories explore-categories--loading" aria-label="Đang tải danh mục" role="status">
            {categories.map((category) => <div key={category.kind} aria-hidden="true"><span /><span /></div>)}
          </section>
        ) : home.isError ? (
          <Status title="Chưa tải được dữ liệu khám phá" description={messageOf(home.error)} retry={() => void home.refetch()} />
        ) : (
          <section className="explore-categories" aria-label="Danh mục địa điểm">
            {home.data.categories.map((category) => {
              const Icon = categories.find((item) => item.kind === category.kind)?.icon ?? Compass;
              return (
                <Link to={category.browsePath} key={category.kind}>
                  <span><Icon size={24} /></span>
                  <div>
                    <h2>{category.label}</h2>
                    <p>{category.total.toLocaleString('vi-VN')} địa điểm</p>
                  </div>
                  <ArrowRight size={17} />
                </Link>
              );
            })}
          </section>
        )}
        <section className="explore-section">
          <div className="explore-section-heading">
            <div>
              <p className="explore-eyebrow">Lên đường khám phá</p>
              <h2>Thành phố cho chuyến đi tiếp theo</h2>
            </div>
            <Link to="/cities" className="explore-text-link">
              Xem tất cả <ArrowRight size={17} />
            </Link>
          </div>
          {cities.isPending ? (
            <CardSkeletons kind="city" count={4} layout="four" />
          ) : cities.isError ? (
            <Status
              title="Chưa tải được thành phố"
              description={messageOf(cities.error)}
              retry={() => void cities.refetch()}
            />
          ) : cities.data.length ? (
            <div className="explore-grid explore-grid--four">
              {cities.data.slice(0, 4).map((c) => (
                <CityCard city={c} key={c._id} />
              ))}
            </div>
          ) : (
            <Status
              title="Những điểm đến mới đang chờ được cập nhật"
              description="Danh sách thành phố hiện chưa có nội dung. Bạn có thể quay lại sau hoặc khám phá các loại địa điểm."
            >
              <Link
                to="/places"
                className="explore-button explore-button--outline"
              >
                Khám phá địa điểm <ArrowRight size={16} />
              </Link>
            </Status>
          )}
        </section>
        {home.isSuccess && (
          <>
            <section className="explore-section">
              <div className="explore-section-heading">
                <div>
                  <p className="explore-eyebrow">Trải nghiệm được cộng đồng yêu thích</p>
                  <h2>Được đánh giá cao</h2>
                </div>
                <Link to={home.data.topRated.browsePath} className="explore-text-link">
                  Xem tất cả <ArrowRight size={17} />
                </Link>
              </div>
              {home.data.topRated.places.length ? (
                <div className="explore-grid explore-grid--results">
                  {home.data.topRated.places.map((place) => <PlaceCard key={`${place.kind}-${place._id}`} place={place} />)}
                </div>
              ) : (
                <Status title="Chưa có địa điểm được đánh giá" description="Các địa điểm sẽ xuất hiện ở đây sau khi có đánh giá từ cộng đồng." />
              )}
            </section>
            {home.data.sections.map((section) => (
              <section className="explore-section" key={section.kind}>
                <div className="explore-section-heading">
                  <div>
                    <p className="explore-eyebrow">Khám phá theo sở thích</p>
                    <h2>{section.label}</h2>
                  </div>
                  <Link to={section.browsePath} className="explore-text-link">
                    Xem tất cả <ArrowRight size={17} />
                  </Link>
                </div>
                {section.places.length ? (
                  <div className="explore-grid explore-grid--results">
                    {section.places.map((place) => <PlaceCard key={`${place.kind}-${place._id}`} place={place} />)}
                  </div>
                ) : (
                  <p className="explore-muted">Chưa có địa điểm trong danh mục này.</p>
                )}
              </section>
            ))}
          </>
        )}
      </div>
      <section className="explore-invite">
        <p className="explore-eyebrow">Một chuyến đi, nhiều trải nghiệm</p>
        <h2>Bắt đầu từ một nơi bạn muốn đến.</h2>
        <p>
          Khám phá, lưu lại những địa điểm yêu thích và chuẩn bị hành trình của
          riêng bạn.
        </p>
        <Link className="explore-button" to="/places">
          Tìm cảm hứng cho chuyến đi <ArrowRight size={18} />
        </Link>
      </section>
    </ExploreFrame>
  );
}
