import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMovieSearch } from './useMovieSearch';

describe('useMovieSearch', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_TMDB_API_KEY', 'test-key');
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('searches Cinemeta without a TMDB key', async () => {
    vi.stubEnv('VITE_TMDB_API_KEY', '');
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ metas: [{
        id: 'tt12', name: 'Test Movie', poster: 'https://example.com/poster.jpg',
        releaseInfo: '2020',
      }] }),
    });
    const { result } = renderHook(() => useMovieSearch());
    await act(async () => result.current.searchMovies('Test Movie'));
    expect(global.fetch).toHaveBeenCalledWith('https://v3-cinemeta.strem.io/catalog/movie/top/search=Test%20Movie.json');
    expect(result.current.movies[0]).toMatchObject({
      id: 'tt12', title: 'Test Movie', posterUrl: 'https://example.com/poster.jpg',
      release_date: '2020',
    });
  });

  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useMovieSearch());

    expect(result.current.query).toBe('');
    expect(result.current.movies).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('should update query', () => {
    const { result } = renderHook(() => useMovieSearch());

    act(() => {
      result.current.setQuery('test');
    });

    expect(result.current.query).toBe('test');
  });

  it('should handle successful movie search', async () => {
    const mockMovies = [
      { id: 1, title: 'Test Movie', poster_path: '/test.jpg', overview: 'Test' },
    ];

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ results: mockMovies }),
      })
    );

    const { result } = renderHook(() => useMovieSearch());

    await act(async () => {
      await result.current.searchMovies('test');
    });

    expect(result.current.movies).toEqual(mockMovies);
    expect(result.current.error).toBe(null);
    expect(global.fetch).toHaveBeenCalled();
  });

  it('should handle empty search query', async () => {
    const { result } = renderHook(() => useMovieSearch());

    await act(async () => {
      await result.current.searchMovies('');
    });

    expect(result.current.movies).toEqual([]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should handle API error', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
      })
    );

    const { result } = renderHook(() => useMovieSearch());

    await act(async () => {
      await result.current.searchMovies('test');
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.movies).toEqual([]);
  });
});
