# KiduMall Baby Store - AI-Powered Affiliate eCommerce Platform

A complete, production-ready affiliate eCommerce website that automatically imports products from sitemaps and generates AI-powered marketing content.

## 🚀 Features

### Core Features
- **Automatic Product Import** - Syncs products from any sitemap.xml
- **Affiliate URL Management** - Automatically adds tracking prefix to all product URLs
- **AI Content Generator** - Creates SEO content, social media posts, reviews, and more
- **Smart Search & Filters** - Advanced product discovery
- **Wishlist System** - Save favorite products
- **Blog System** - AI-powered blog content generation
- **Analytics Dashboard** - Track views, clicks, and performance
- **Newsletter Subscription** - Email list building
- **SEO Optimized** - Meta tags, schema markup, sitemaps
- **Mobile-First Design** - Responsive PWA-ready interface
- **Admin Dashboard** - Complete management interface

### Technical Stack
- **Frontend**: React 18, React Router, Framer Motion
- **Backend**: Node.js, Express.js
- **Database**: SQLite
- **AI**: OpenAI GPT (with fallback templates)
- **Styling**: Custom CSS with CSS Variables

## 📁 Project Structure

```
/workspace
├── backend/
│   ├── server.js          # Main Express server
│   ├── database.js        # SQLite database setup
│   ├── importer.js        # Sitemap product importer
│   ├── aiGenerator.js     # AI content generator
│   ├── package.json
│   └── .env
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js
│   │   │   └── Footer.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── ProductPage.js
│   │   │   ├── ProductsPage.js
│   │   │   └── admin/
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── CartContext.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager
- OpenAI API Key (optional, for AI features)

### Backend Setup

1. Navigate to backend directory:
```bash
cd /workspace/backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
PORT=5000
JWT_SECRET=your_secret_key_change_in_production
ADMIN_EMAIL=admin@kidsmall.com
ADMIN_PASSWORD=admin123
DATABASE_PATH=./kidsmall.db
OPENAI_API_KEY=your_openai_api_key_here
SITEMAP_URL=https://rforrabbit.com/sitemap.xml
AFFILIATE_PREFIX=https://r31.gotrackier.io/t/MTkxXzI/?url=
NODE_ENV=production
```

4. Start the backend server:
```bash
npm start
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd /workspace/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment in `.env`:
```env
REACT_APP_API_URL=http://localhost:5000
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## 🎯 Usage Guide

### Admin Login
- Default credentials: `admin@kidsmall.com` / `admin123`
- Access admin panel at `/admin/login`

### Syncing Products

1. Login to admin dashboard
2. Click "Sync Products" button
3. System will:
   - Fetch sitemap.xml
   - Extract product URLs
   - Scrape product data
   - Add affiliate prefix to URLs
   - Generate AI content

### AI Content Generation
- Automatic on product import
- Manual regeneration available in admin
- Generates:
  - SEO titles & descriptions
  - Social media posts (Facebook, Instagram, LinkedIn, Twitter, Pinterest, WhatsApp)
  - Product reviews
  - Buying guides
  - FAQ content
  - 30+ hashtags

### Managing Products
- View all imported products
- Edit product details
- Delete products
- Regenerate AI content
- View analytics

## 📊 API Endpoints

### Public APIs
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/:id/full` - Get product with AI content
- `GET /api/categories` - List categories
- `GET /api/brands` - List brands
- `POST /api/newsletter/subscribe` - Subscribe to newsletter
- `GET /api/blog` - List blog posts
- `GET /api/settings` - Get store settings

### Admin APIs (Require Authentication)
- `POST /api/auth/login` - Admin login
- `POST /api/admin/products/sync` - Sync products from sitemap
- `POST /api/admin/products/:id/generate-content` - Generate AI content
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/analytics/dashboard` - Get dashboard stats
- `GET /api/admin/import-logs` - Get import history
- `GET /api/admin/newsletter/subscribers` - Get subscribers

## 🎨 Branding

### Colors
- **Primary**: #2563EB (Blue)
- **Secondary**: #10B981 (Green)
- **Accent**: #F59E0B (Amber)

### Logo
- Text: "KiduMall"
- Tagline: "Premium Baby Products for Modern Parents"

## 🔒 Security Features

- JWT-based authentication
- Rate limiting on API endpoints
- Helmet.js security headers
- CORS protection
- Input validation
- SQL injection prevention
- XSS protection
- CSRF protection

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: 768px, 1024px, 1280px
- Touch-friendly interface
- PWA ready
- Offline support capable

## ⚡ Performance Optimizations

- Lazy loading images
- Code splitting
- Compression enabled
- Caching strategies
- CDN ready
- Optimized database queries

## 🔄 Auto-Sync

Products are automatically synced every 24 hours via cron job. Can be disabled in settings.

## 📝 Database Schema

### Tables
- `users` - Admin users
- `products` - Product catalog
- `ai_content` - Generated marketing content
- `categories` - Product categories
- `brands` - Product brands
- `blog_posts` - Blog articles
- `analytics` - Event tracking
- `wishlist` - User wishlists
- `newsletter_subscribers` - Email subscribers
- `import_logs` - Import history
- `settings` - Store configuration

## 🚀 Deployment

### Build for Production

Frontend:
```bash
cd /workspace/frontend
npm run build
```

Backend:
```bash
cd /workspace/backend
npm install --production
```

### Environment Variables for Production
- Set strong JWT_SECRET
- Use production database path
- Configure proper OPENAI_API_KEY
- Update SITEMAP_URL if needed
- Set NODE_ENV=production

### Hosting Options
- VPS (DigitalOcean, Linode, AWS EC2)
- Platform as a Service (Heroku, Railway, Render)
- Static hosting for frontend + separate backend hosting

## 🧪 Testing

Default test credentials:
- Email: `admin@kidsmall.com`
- Password: `admin123`

**Important**: Change these in production!

## 📈 Analytics

Track:
- Product views
- Affiliate clicks
- Top performing products
- Category performance
- Traffic sources
- Conversion metrics

## 🤝 Support

For issues and questions:
1. Check the documentation
2. Review error logs in backend
3. Verify environment configuration
4. Check database integrity

## 📄 License

This project is proprietary software created for KiduMall Baby Store.

---

**Built with ❤️ for modern parents everywhere**

*Last Updated: 2024*
