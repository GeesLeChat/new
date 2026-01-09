import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../contexts/WishlistContext';
import styles from './Wishlist.module.css';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const Wishlist = () => {
  const { wishlist, removeFromWishlist } = useWishlist();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWishlist = useMemo(() => {
    return wishlist.filter(movie =>
      movie.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [wishlist, searchQuery]);

  return (
    <div className={styles.container}>
      <h1 className={styles.mainTitle}>❤️ My Wishlist</h1>

      <div className={styles.controls}>
        <input
          type="text"
          placeholder="Search in wishlist..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
        <Link to="/" className={styles.backButton}>Back to Movies</Link>
      </div>

      <p className={styles.wishlistCount}>
        Total movies in wishlist: {wishlist.length}
      </p>

      {filteredWishlist.length === 0 ? (
        <p className={styles.emptyMessage}>
          {searchQuery ? 'No movies found matching your search.' : 'Your wishlist is empty.'}
        </p>
      ) : (
        <div className={styles.movieGrid}>
          {filteredWishlist.map((movie) => (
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
                  onClick={() => removeFromWishlist(movie.id)}
                  className={styles.removeButton}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;