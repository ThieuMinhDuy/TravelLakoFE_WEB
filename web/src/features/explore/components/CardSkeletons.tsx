export function CardSkeletons({
  count = 6,
  kind = 'place',
  layout = 'default',
}: {
  count?: number;
  kind?: 'place' | 'city';
  layout?: 'default' | 'results' | 'four';
}) {
  return (
    <div className={`explore-grid${layout === 'default' ? '' : ` explore-grid--${layout}`}`} role="status" aria-label="Đang tải dữ liệu">
      {Array.from({ length: count }, (_, i) => (
        <div className={`explore-card-skeleton explore-card-skeleton--${kind}`} key={i} aria-hidden="true">
          <div className="explore-card-skeleton-media" />
          <div className="explore-card-skeleton-body">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      ))}
    </div>
  );
}
