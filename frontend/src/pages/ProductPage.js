import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { ShoppingCart, Heart, Share2, Star, Truck, Shield, RotateCcw } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart, addToWishlist } = useCart();

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const response = await productsAPI.getFull(id);
      setProduct(response.data);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (product?.affiliate_url) {
      window.open(product.affiliate_url, '_blank');
    }
  };

  if (loading) return <div className="container"><div className="spinner"></div></div>;
  if (!product) return <div className="container">Product not found</div>;

  return (
    <div className="product-page container">
      <nav className="breadcrumb">
        <Link to="/">Home</Link> / <Link to="/products">Products</Link> / {product.product_name}
      </nav>

      <div className="product-detail-grid">
        <div className="product-images">
          <img src={product.product_image || '/placeholder.jpg'} alt={product.product_name} />
        </div>

        <div className="product-info-main">
          <h1>{product.product_name}</h1>
          {product.brand && <p className="brand">by {product.brand}</p>}
          
          <div className="rating">
            <Star size={20} fill="#F59E0B" color="#F59E0B" />
            <span>{product.rating || '4.5'} ({product.review_count || 0} reviews)</span>
          </div>

          <div className="price-section">
            {product.price && <span className="price">${product.price.toFixed(2)}</span>}
            {product.original_price && (
              <span className="original-price">${product.original_price.toFixed(2)}</span>
            )}
          </div>

          <p className="description">{product.description}</p>

          <div className="action-buttons">
            <button onClick={handleBuyNow} className="btn btn-primary btn-large">
              Buy Now <ShoppingCart size={20} />
            </button>
            <button onClick={() => addToWishlist(product)} className="btn btn-outline">
              <Heart size={20} /> Wishlist
            </button>
            <button className="btn btn-outline"><Share2 size={20} /></button>
          </div>

          <div className="features-list">
            <div className="feature-item"><Truck size={18} /> Free Shipping</div>
            <div className="feature-item"><Shield size={18} /> Quality Guaranteed</div>
            <div className="feature-item"><RotateCcw size={18} /> Easy Returns</div>
          </div>
        </div>
      </div>

      {product.ai_content && (
        <div className="ai-content-section">
          <h2>AI Generated Content</h2>
          <div className="content-tabs">
            <div className="tab-content">
              <h3>Social Media Posts</h3>
              <div className="social-posts">
                <div className="post-card">
                  <h4>Facebook</h4>
                  <p>{product.ai_content.facebook_post}</p>
                </div>
                <div className="post-card">
                  <h4>Instagram</h4>
                  <p>{product.ai_content.instagram_caption}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .product-page { padding: var(--spacing-xl) 0; }
        .breadcrumb { margin-bottom: var(--spacing-lg); color: var(--gray-600); }
        .product-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--spacing-2xl);
          margin-bottom: var(--spacing-2xl);
        }
        .product-images img {
          width: 100%;
          border-radius: var(--radius-lg);
        }
        .product-info-main h1 { font-size: 2rem; margin-bottom: var(--spacing-sm); }
        .brand { color: var(--gray-600); margin-bottom: var(--spacing-md); }
        .rating { display: flex; align-items: center; gap: var(--spacing-sm); margin-bottom: var(--spacing-md); }
        .price-section { margin-bottom: var(--spacing-lg); }
        .price { font-size: 2rem; font-weight: 700; color: var(--primary-color); }
        .original-price { text-decoration: line-through; color: var(--gray-400); margin-left: var(--spacing-md); }
        .description { color: var(--gray-700); line-height: 1.8; margin-bottom: var(--spacing-lg); }
        .action-buttons { display: flex; gap: var(--spacing-md); margin-bottom: var(--spacing-lg); }
        .btn-large { padding: var(--spacing-md) var(--spacing-xl); font-size: 1.125rem; }
        .features-list { display: flex; gap: var(--spacing-lg); flex-wrap: wrap; }
        .feature-item { display: flex; align-items: center; gap: var(--spacing-sm); color: var(--gray-700); }
        .ai-content-section { background: var(--gray-50); padding: var(--spacing-xl); border-radius: var(--radius-lg); margin-top: var(--spacing-xl); }
        .social-posts { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: var(--spacing-lg); }
        .post-card { background: white; padding: var(--spacing-lg); border-radius: var(--radius-md); }
        @media (max-width: 768px) {
          .product-detail-grid { grid-template-columns: 1fr; }
          .action-buttons { flex-direction: column; }
        }
      `}</style>
    </div>
  );
};

export default ProductPage;
