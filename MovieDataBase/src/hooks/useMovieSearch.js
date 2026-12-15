import { useState } from 'react';

export const useMovieSearch = () => {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchMovies = async (searchQuery) => {
    if (!searchQuery.trim()) {
      setError(null);
      setMovies([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY?.trim();
      const term = encodeURIComponent(searchQuery.trim());
      const url = apiKey
        ? `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(apiKey)}&query=${term}`
        : `https://v3-cinemeta.strem.io/catalog/movie/top/search=${term}.json`;
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      setMovies(apiKey ? data.results || [] : (data.metas || []).map(movie => ({
        id: movie.id,
        title: movie.name,
        release_date: String(movie.releaseInfo || ''),
        posterUrl: movie.poster,
        source: 'cinemeta',
      })));
    } catch (err) {
      setMovies([]);
      setError(err.message);
      console.error('Error searching movies:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    query,
    setQuery,
    movies,
    isLoading,
    error,
    searchMovies
  };
};
