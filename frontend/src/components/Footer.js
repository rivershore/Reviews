import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Pinterest, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* About */}
          <div className="footer-section">
            <h3>KiduMall</h3>
            <p>Premium Baby Products for Modern Parents</p>
            <div className="social-links">
              <a href="#" aria-label="Facebook"><Facebook size={20} /></a>
              <a href="#" aria-label="Instagram"><Instagram size={20} /></a>
              <a href="#" aria-label="Twitter"><Twitter size={20} /></a>
              <a href="#" aria-label="Pinterest"><Pinterest size={20} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer-section">
            <h4>Categories</h4>
            <ul>
              <li><Link to="/category/strollers">Strollers</Link></li>
              <li><Link to="/category/car-seats">Car Seats</Link></li>
              <li><Link to="/category/cribs">Cribs & Nursery</Link></li>
              <li><Link to="/category/toys">Toys</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-section">
            <h4>Newsletter</h4>
            <p>Subscribe for exclusive deals and parenting tips</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email" required />
              <button type="submit"><Mail size={18} /></button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} KiduMall Baby Store. All rights reserved.</p>
        </div>
      </div>

      <style jsx>{`
        .footer {
          background: var(--gray-900);
          color: white;
          padding: var(--spacing-2xl) 0 var(--spacing-lg);
          margin-top: var(--spacing-2xl);
        }

        .footer-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--spacing-xl);
          margin-bottom: var(--spacing-xl);
        }

        .footer-section h3 {
          font-size: 1.5rem;
          color: var(--primary-color);
          margin-bottom: var(--spacing-sm);
        }

        .footer-section h4 {
          font-size: 1.125rem;
          margin-bottom: var(--spacing-md);
          color: white;
        }

        .footer-section p {
          color: var(--gray-400);
          line-height: 1.6;
        }

        .footer-section ul {
          list-style: none;
        }

        .footer-section ul li {
          margin-bottom: var(--spacing-sm);
        }

        .footer-section ul a {
          color: var(--gray-400);
          transition: color var(--transition-fast);
        }

        .footer-section ul a:hover {
          color: var(--primary-color);
        }

        .social-links {
          display: flex;
          gap: var(--spacing-md);
          margin-top: var(--spacing-md);
        }

        .social-links a {
          color: var(--gray-400);
          transition: color var(--transition-fast);
        }

        .social-links a:hover {
          color: var(--primary-color);
        }

        .newsletter-form {
          display: flex;
          gap: var(--spacing-sm);
          margin-top: var(--spacing-md);
        }

        .newsletter-form input {
          flex: 1;
          padding: var(--spacing-sm);
          border: none;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
        }

        .newsletter-form button {
          padding: var(--spacing-sm);
          background: var(--primary-color);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: background var(--transition-fast);
        }

        .newsletter-form button:hover {
          background: #1d4ed8;
        }

        .footer-bottom {
          border-top: 1px solid var(--gray-800);
          padding-top: var(--spacing-lg);
          text-align: center;
          color: var(--gray-500);
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .footer {
            padding: var(--spacing-xl) 0 var(--spacing-md);
          }

          .footer-grid {
            grid-template-columns: 1fr;
            gap: var(--spacing-lg);
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
