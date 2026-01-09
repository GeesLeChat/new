import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useWishlist } from '../contexts/WishlistContext';
import styles from './MovieDetail.module.css';

const API_KEY = 'API_key'; // <--- API key
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      setLoading(true);
      try {
        const [movieResponse, creditsResponse, similarResponse, videosResponse] = await Promise.all([
          fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`),
          fetch(`${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}`),
          fetch(`${BASE_URL}/movie/${id}/similar?api_key=${API_KEY}`),
          fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`)
        ]);

        const movieData = await movieResponse.json();
        const creditsData = await creditsResponse.json();
        const similarData = await similarResponse.json();
        const videosData = await videosResponse.json();

        setMovie(movieData);
        setCast(creditsData.cast.slice(0, 10));
        setSimilarMovies(similarData.results.slice(0, 6));

        const trailerVideo = videosData.results.find(video => video.type === 'Trailer' && video.site === 'YouTube');
        setTrailer(trailerVideo);
      } catch (error) {
        console.error('Error fetching movie details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  const handleWishlistToggle = () => {
    if (isInWishlist(movie.id)) {
      removeFromWishlist(movie.id);
    } else {
      addToWishlist(movie);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (!movie) {
    return <div className={styles.error}>Movie not found</div>;
  }

  return (
    <div className={styles.container}>
      <Link to="/" className={styles.backButton}>← Back to Movies</Link>

      <div className={styles.movieDetail}>
        <div className={styles.posterSection}>
          <img
            src={movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/placeholder.jpg'}
            alt={movie.title}
            className={styles.poster}
          />
          <button
            onClick={handleWishlistToggle}
            className={isInWishlist(movie.id) ? styles.removeWishlist : styles.addWishlist}
          >
            {isInWishlist(movie.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
          </button>
        </div>

        <div className={styles.infoSection}>
          <h1>{movie.title}</h1>
          <p className={styles.releaseDate}>Release Date: {movie.release_date}</p>
          <p className={styles.rating}>Rating: {movie.vote_average}/10</p>
          <p className={styles.genres}>
            Genres: {movie.genres.map(genre => genre.name).join(', ')}
          </p>
          <p className={styles.overview}>{movie.overview}</p>

          {trailer && (
            <div className={styles.trailerSection}>
              <h2>Trailer</h2>
              <iframe
                width="560"
                height="315"
                src={`https://www.youtube.com/embed/${trailer.key}`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          )}
        </div>
      </div>

      <div className={styles.castSection}>
        <h2>Main Cast</h2>
        <div className={styles.castGrid}>
          {cast.map((actor) => (
            <div key={actor.id} className={styles.castMember}>
              <img
                src={actor.profile_path ? `${IMAGE_BASE_URL}${actor.profile_path}` : '/placeholder.jpg'}
                alt={actor.name}
                className={styles.castImage}
              />
              <p className={styles.castName}>{actor.name}</p>
              <p className={styles.castCharacter}>{actor.character}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.similarSection}>
        <h2>Similar Movies</h2>
        <div className={styles.similarGrid}>
          {similarMovies.map((similarMovie) => (
            <Link key={similarMovie.id} to={`/movie/${similarMovie.id}`} className={styles.similarMovie}>
              <img
                src={similarMovie.poster_path ? `${IMAGE_BASE_URL}${similarMovie.poster_path}` : '/placeholder.jpg'}
                alt={similarMovie.title}
                className={styles.similarPoster}
              />
              <h3>{similarMovie.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;