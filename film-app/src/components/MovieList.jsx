import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../contexts/WishlistContext';
import useDebounce from '../hooks/useDebounce';
import styles from './MovieList.module.css';

const API_KEY = 'API_key'; // <--- API key
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const MovieList = () => {
  const [movies, setMovies] = useState([]);
  const [category, setCategory] = useState('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const fetchMovies = useCallback(async (category, query = '', page = 1) => {
    setLoading(true);
    let url;
    if (query) {
      url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&page=${page}`;
    } else {
      url = `${BASE_URL}/movie/${category}?api_key=${API_KEY}&page=${page}`;
    }

    try {
      const response = await fetch(url);
      const data = await response.json();
      setMovies(data.results || []);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies(category, debouncedSearchQuery, page);
  }, [category, debouncedSearchQuery, page, fetchMovies]);

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setPage(1);
    setSearchQuery('');
  };

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    setPage(1);
  }, []);

  const handleAddToWishlist = (movie) => {
    if (isInWishlist(movie.id)) {
      removeFromWishlist(movie.id);
    } else {
      addToWishlist(movie);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.mainTitle}>🎬 Movie Collection</h1>

      <div className={styles.controls}>
        <div className={styles.categories}>
          {['popular', 'now_playing', 'top_rated', 'upcoming'].map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={category === cat ? styles.active : ''}
            >
              {cat.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search movies..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {loading && <p>Loading...</p>}

      <div className={styles.movieGrid}>
        {movies.map((movie) => (
          <div key={movie.id} className={styles.movieCard}>
            <img
              src={movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/placeholder.jpg'}
              alt={movie.title}
              className={styles.moviePoster}
            />
            <h3>{movie.title}</h3>
            <p>Rating: {movie.vote_average}</p>
            <div className={styles.cardActions}>
              <Link to={`/movie/${movie.id}`} className={styles.detailsButton}>
                View Details
              </Link>
              <button
                onClick={() => handleAddToWishlist(movie)}
                className={isInWishlist(movie.id) ? styles.removeWishlist : styles.addWishlist}
              >
                {isInWishlist(movie.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.pagination}>
        <button onClick={() => setPage((prev) => Math.max(prev - 1, 1))} disabled={page === 1}>
          Previous
        </button>
        <span>Page {page}</span>
        <button onClick={() => setPage((prev) => prev + 1)}>
          Next
        </button>
      </div>
    </div>
  );
};

export default MovieList;