import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../contexts/WishlistContext';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { wishlist } = useWishlist();

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContainer}>
        <Link to="/" className={styles.logo}>
          MovieApp
        </Link>
        <div className={styles.navLinks}>
          <Link to="/" className={styles.navLink}>
            Home
          </Link>
          <Link to="/wishlist" className={styles.navLink}>
            Wishlist ({wishlist.length})
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;