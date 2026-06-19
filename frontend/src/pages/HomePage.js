import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { Star, ArrowRight, TrendingUp, Award, Truck } from 'lucide-react';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const response = await productsAPI.getAll({ limit: 8 });
      setFeaturedProducts(response.data.products || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1>Premium Baby Products for Modern Parents</h1>
            <p>Discover the best baby gear, toys, and essentials curated with love</p>
            <Link to="/products" className="btn btn-primary">
              Shop Now <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <Truck size={40} color="#2563EB" />
              <h3>Free Shipping</h3>
              <p>On orders over $50</p>
            </div>
            <div className="feature-card">
              <Award size={40} color="#10B981" />
              <h3>Quality Guaranteed</h3>
              <p>Certified safe products</p>
            </div>
            <div className="feature-card">
              <TrendingUp size={40} color="#F59E0B" />
              <h3>Best Prices</h3>
              <p>Competitive pricing always</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="products-section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Products</h2>
            <Link to="/products" className="view-all">View All →</Link>
          </div>
          
          {loading ? (
            <div className="loading-grid">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="product-card skeleton">
                  <div className="product-image-placeholder"></div>
                  <div className="product-info-placeholder"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="products-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <h2>Shop by Category</h2>
          <div className="categories-grid">
            {['Strollers', 'Car Seats', 'Cribs', 'Toys', 'Feeding', 'Clothing'].map(category => (
              <Link key={category} to={`/category/${category.toLowerCase()}`} className="category-card">
                <span>{category}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .home-page {
          min-height: 100vh;
        }

        .hero-section {
          background: linear-gradient(135deg, var(--primary-color), #1e40af);
          color: white;
          padding: 80px 0;
          text-align: center;
        }

        .hero-content h1 {
          font-size: 3rem;
          margin-bottom: var(--spacing-md);
          color: white;
        }

        .hero-content p {
          font-size: 1.25rem;
          margin-bottom: var(--spacing-xl);
          opacity: 0.9;
        }

        .hero-content .btn {
          font-size: 1.125rem;
          padding: var(--spacing-md) var(--spacing-xl);
        }

        .features-section {
          padding: var(--spacing-2xl) 0;
          background: white;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--spacing-xl);
        }

        .feature-card {
          text-align: center;
          padding: var(--spacing-xl);
        }

        .feature-card h3 {
          margin-top: var(--spacing-md);
          margin-bottom: var(--spacing-sm);
        }

        .feature-card p {
          color: var(--gray-600);
        }

        .products-section {
          padding: var(--spacing-2xl) 0;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--spacing-lg);
        }

        .section-header h2 {
          font-size: 2rem;
        }

        .view-all {
          color: var(--primary-color);
          font-weight: 600;
        }

        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: var(--spacing-lg);
        }

        .loading-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: var(--spacing-lg);
        }

        .categories-section {
          padding: var(--spacing-2xl) 0;
          background: var(--gray-50);
        }

        .categories-section h2 {
          text-align: center;
          margin-bottom: var(--spacing-xl);
          font-size: 2rem;
        }

        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: var(--spacing-md);
        }

        .category-card {
          background: white;
          padding: var(--spacing-xl);
          text-align: center;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-md);
          transition: all var(--transition-base);
          font-weight: 600;
          color: var(--gray-700);
        }

        .category-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl);
          color: var(--primary-color);
        }

        @media (max-width: 768px) {
          .hero-content h1 {
            font-size: 2rem;
          }

          .section-header {
            flex-direction: column;
            gap: var(--spacing-md);
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

// Product Card Component
const ProductCard = ({ product }) => {
  const discount = product.original_price && product.price 
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <Link to={`/product/${product.id}`} className="product-card card">
      <div className="product-image-wrapper">
        <img
          src={product.product_image || '/placeholder.jpg'}
          alt={product.product_name}
          loading="lazy"
        />
        {discount > 0 && (
          <span className="discount-badge">-{discount}%</span>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.product_name}</h3>
        {product.brand && <p className="product-brand">{product.brand}</p>}
        <div className="product-rating">
          <Star size={16} fill="#F59E0B" color="#F59E0B" />
          <span>{product.rating || '4.5'}</span>
        </div>
        <div className="product-price">
          {product.price && <span className="current-price">${product.price.toFixed(2)}</span>}
          {product.original_price && (
            <span className="original-price">${product.original_price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default HomePage;
