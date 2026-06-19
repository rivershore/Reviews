import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Search, Menu, X, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Header = ({ isMenuOpen, setIsMenuOpen }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { cartCount, wishlistItems } = useCart();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="header">
      {/* Top Bar */}
      <div className="top-bar">
        <div className="container flex justify-between items-center">
          <p className="top-bar-text">
            🎉 Free Shipping on Orders Over $50 | Use Code: BABY10 for 10% Off
          </p>
          <div className="top-bar-links">
            {isAuthenticated ? (
              <>
                <Link to="/admin/dashboard">Dashboard</Link>
                <button onClick={logout} className="text-link">Logout</button>
              </>
            ) : (
              <Link to="/admin/login">Admin Login</Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="main-header">
        <div className="container flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="logo">
            <span className="logo-text">KiduMall</span>
            <span className="logo-tagline">Baby Store</span>
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="search-form desktop-only">
            <input
              type="text"
              placeholder="Search for baby products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <Search size={20} />
            </button>
          </form>

          {/* Actions */}
          <div className="header-actions">
            <Link to="/wishlist" className="action-btn">
              <Heart size={24} />
              {wishlistItems.length > 0 && (
                <span className="badge">{wishlistItems.length}</span>
              )}
            </Link>
            <Link to="/cart" className="action-btn">
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="badge">{cartCount}</span>
              )}
            </Link>
            <button
              className="action-btn mobile-only"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className={`navigation ${isMenuOpen ? 'active' : ''}`}>
        <div className="container">
          <ul className="nav-list">
            <li><Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link></li>
            <li><Link to="/products" onClick={() => setIsMenuOpen(false)}>All Products</Link></li>
            <li><Link to="/category/strollers" onClick={() => setIsMenuOpen(false)}>Strollers</Link></li>
            <li><Link to="/category/car-seats" onClick={() => setIsMenuOpen(false)}>Car Seats</Link></li>
            <li><Link to="/category/cribs" onClick={() => setIsMenuOpen(false)}>Cribs & Nursery</Link></li>
            <li><Link to="/category/toys" onClick={() => setIsMenuOpen(false)}>Toys</Link></li>
            <li><Link to="/category/feeding" onClick={() => setIsMenuOpen(false)}>Feeding</Link></li>
            <li><Link to="/blog" onClick={() => setIsMenuOpen(false)}>Blog</Link></li>
          </ul>
          
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="search-form mobile-only">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <Search size={20} />
            </button>
          </form>
        </div>
      </nav>

      <style jsx>{`
        .header {
          background: white;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .top-bar {
          background: var(--primary-color);
          color: white;
          padding: var(--spacing-sm) 0;
          font-size: 0.875rem;
        }

        .top-bar-text {
          margin: 0;
          font-weight: 500;
        }

        .top-bar-links a,
        .top-bar-links button {
          color: white;
          text-decoration: none;
          margin-left: var(--spacing-lg);
          font-weight: 500;
          background: none;
          border: none;
          cursor: pointer;
        }

        .main-header {
          padding: var(--spacing-md) 0;
        }

        .logo {
          display: flex;
          flex-direction: column;
          text-decoration: none;
        }

        .logo-text {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--primary-color);
          line-height: 1;
        }

        .logo-tagline {
          font-size: 0.75rem;
          color: var(--gray-600);
          font-weight: 500;
        }

        .search-form {
          display: flex;
          max-width: 500px;
          flex: 1;
          margin: 0 var(--spacing-xl);
        }

        .search-input {
          flex: 1;
          padding: var(--spacing-sm) var(--spacing-md);
          border: 2px solid var(--gray-200);
          border-radius: var(--radius-md) 0 0 var(--radius-md);
          font-size: 1rem;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary-color);
        }

        .search-btn {
          padding: var(--spacing-sm) var(--spacing-md);
          background: var(--primary-color);
          color: white;
          border: none;
          border-radius: 0 var(--radius-md) var(--radius-md) 0;
          cursor: pointer;
          transition: background var(--transition-fast);
        }

        .search-btn:hover {
          background: #1d4ed8;
        }

        .header-actions {
          display: flex;
          gap: var(--spacing-md);
          align-items: center;
        }

        .action-btn {
          position: relative;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--gray-700);
          padding: var(--spacing-sm);
          transition: color var(--transition-fast);
        }

        .action-btn:hover {
          color: var(--primary-color);
        }

        .action-btn .badge {
          position: absolute;
          top: -5px;
          right: -5px;
          background: var(--accent-color);
          color: white;
          font-size: 0.7rem;
          padding: 2px 6px;
          border-radius: var(--radius-full);
          min-width: 18px;
          text-align: center;
        }

        .navigation {
          border-top: 1px solid var(--gray-200);
          padding: var(--spacing-md) 0;
          display: none;
        }

        .navigation.active {
          display: block;
        }

        .nav-list {
          list-style: none;
          display: flex;
          gap: var(--spacing-lg);
          flex-wrap: wrap;
          justify-content: center;
        }

        .nav-list a {
          color: var(--gray-700);
          text-decoration: none;
          font-weight: 600;
          padding: var(--spacing-sm) var(--spacing-md);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }

        .nav-list a:hover {
          background: var(--gray-100);
          color: var(--primary-color);
        }

        .desktop-only {
          display: flex;
        }

        .mobile-only {
          display: none;
        }

        @media (max-width: 768px) {
          .desktop-only {
            display: none;
          }

          .mobile-only {
            display: flex;
          }

          .logo-text {
            font-size: 1.5rem;
          }

          .nav-list {
            flex-direction: column;
            align-items: center;
          }

          .search-form.mobile-only {
            margin-top: var(--spacing-md);
            max-width: 100%;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;
