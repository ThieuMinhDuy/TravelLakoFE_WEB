import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Photo } from '../components/ExploreUI';

describe('Explore card media', () => {
  it('loads a bounded thumbnail of the same asset and leaves gallery resolution intact', () => {
    const src = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixid=example';
    const { rerender } = render(<Photo src={src} alt="Điểm đến" card />);
    const thumbnail = new URL(screen.getByRole('img').getAttribute('src')!);
    expect(thumbnail.pathname).toBe(new URL(src).pathname);
    expect(thumbnail.searchParams.get('w')).toBe('800');
    expect(thumbnail.searchParams.get('ixid')).toBe('example');
    rerender(<Photo src={src} alt="Điểm đến" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', src);
  });

  it('preserves other image hosts and displays a placeholder when an image fails', () => {
    const src = 'https://example.com/exact-place.jpg?token=original';
    const { rerender } = render(<Photo src={src} alt="Địa điểm" card />);
    expect(screen.getByRole('img')).toHaveAttribute('src', src);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img', { name: 'Chưa có ảnh: Địa điểm' })).toBeInTheDocument();
    rerender(<Photo src="https://example.com/updated-place.jpg" alt="Địa điểm" card />);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/updated-place.jpg');
  });
});
