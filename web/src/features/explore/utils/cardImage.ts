/** Resize only CDN URLs with a known image API; preserve the original asset and other hosts. */
export function cardImageUrl(src: string): string {
  const url = new URL(src);
  if (url.hostname !== 'images.unsplash.com') return src;
  url.searchParams.set('w', '800');
  url.searchParams.set('fit', 'max');
  url.searchParams.set('auto', 'format');
  url.searchParams.set('q', '75');
  return url.href;
}
