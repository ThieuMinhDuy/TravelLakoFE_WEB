import { CardSkeletons } from './CardSkeletons';

export function ExploreLoading() {
  return (
    <div className="explore">
      <div className="explore-container explore-loading">
        <div role="status" aria-label="Đang tải trang">
          <CardSkeletons />
        </div>
      </div>
    </div>
  );
}
