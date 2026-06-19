/**
 * Main Server Application
 * KiduMall Baby Store - Express.js Backend API
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./database');
const importer = require('./importer');
const aiGenerator = require('./aiGenerator');
const cron = require('node-cron');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
    req.user = user;
    next();
  });
};

// ==================== AUTH ROUTES ====================

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    try {
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Authentication error' });
    }
  });
});

// Verify token
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ==================== PRODUCT ROUTES ====================

// Get all products with pagination and filters
app.get('/api/products', (req, res) => {
  const { page = 1, limit = 20, search, category, brand, minPrice, maxPrice, sort = 'newest' } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM products WHERE status = ?';
  let countQuery = 'SELECT COUNT(*) as total FROM products WHERE status = ?';
  let params = ['active'];
  let countParams = ['active'];

  if (search) {
    query += ' AND (product_name LIKE ? OR brand LIKE ? OR description LIKE ?)';
    countQuery += ' AND (product_name LIKE ? OR brand LIKE ? OR description LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
    countParams.push(searchTerm, searchTerm, searchTerm);
  }

  if (category) {
    query += ' AND category = ?';
    countQuery += ' AND category = ?';
    params.push(category);
    countParams.push(category);
  }

  if (brand) {
    query += ' AND brand = ?';
    countQuery += ' AND brand = ?';
    params.push(brand);
    countParams.push(brand);
  }

  if (minPrice) {
    query += ' AND price >= ?';
    countQuery += ' AND price >= ?';
    params.push(parseFloat(minPrice));
    countParams.push(parseFloat(minPrice));
  }

  if (maxPrice) {
    query += ' AND price <= ?';
    countQuery += ' AND price <= ?';
    params.push(parseFloat(maxPrice));
    countParams.push(parseFloat(maxPrice));
  }

  // Sorting
  let orderBy = 'created_at DESC';
  switch (sort) {
    case 'price_asc':
      orderBy = 'price ASC';
      break;
    case 'price_desc':
      orderBy = 'price DESC';
      break;
    case 'name_asc':
      orderBy = 'product_name ASC';
      break;
    case 'rating':
      orderBy = 'rating DESC';
      break;
    default:
      orderBy = 'created_at DESC';
  }

  query += ` ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult.total,
          totalPages: Math.ceil(countResult.total / limit)
        }
      });
    });
  });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Track view
    db.run(
      'INSERT INTO analytics (event_type, product_id) VALUES (?, ?)',
      ['product_view', id]
    );

    res.json(product);
  });
});

// Get product with AI content
app.get('/api/products/:id/full', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, product) => {
    if (err || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    db.get('SELECT * FROM ai_content WHERE product_id = ?', [id], (err, aiContent) => {
      res.json({
        ...product,
        ai_content: aiContent
      });
    });
  });
});

// ==================== ADMIN PRODUCT ROUTES ====================

// Sync products from sitemap
app.post('/api/admin/products/sync', authenticateToken, async (req, res) => {
  try {
    const sitemapUrl = process.env.SITEMAP_URL || 'https://rforrabbit.com/sitemap.xml';
    const result = await importer.importProducts(sitemapUrl);
    
    // Generate AI content for new products
    if (result.imported > 0) {
      db.all('SELECT id FROM products ORDER BY created_at DESC LIMIT ?', [result.imported], async (err, newProducts) => {
        if (!err && newProducts) {
          for (const product of newProducts) {
            await aiGenerator.generateProductContent(product.id);
          }
        }
      });
    }

    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate AI content for product
app.post('/api/admin/products/:id/generate-content', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const content = await aiGenerator.generateProductContent(id);
    res.json({ success: true, content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
app.delete('/api/admin/products/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.run('UPDATE products SET status = ? WHERE id = ?', ['deleted', id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true, message: 'Product deleted' });
  });
});

// Update product
app.put('/api/admin/products/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const fields = [];
  const values = [];
  
  Object.keys(updates).forEach(key => {
    if (key !== 'id' && key !== 'created_at') {
      fields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  });
  
  if (fields.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }
  
  values.push(id);
  
  db.run(
    `UPDATE products SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true, message: 'Product updated' });
    }
  );
});

// ==================== CATEGORIES & BRANDS ====================

app.get('/api/categories', (req, res) => {
  db.all('SELECT DISTINCT category as name FROM products WHERE status = ? AND category IS NOT NULL', ['active'], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows.map(r => r.name));
  });
});

app.get('/api/brands', (req, res) => {
  db.all('SELECT DISTINCT brand as name FROM products WHERE status = ? AND brand IS NOT NULL', ['active'], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows.map(r => r.name));
  });
});

// ==================== ANALYTICS ====================

app.get('/api/analytics/dashboard', authenticateToken, (req, res) => {
  const stats = {};

  // Total products
  db.get('SELECT COUNT(*) as total FROM products WHERE status = ?', ['active'], (err, row) => {
    stats.totalProducts = row ? row.total : 0;

    // Products with AI content
    db.get('SELECT COUNT(DISTINCT product_id) as total FROM ai_content', (err, row) => {
      stats.productsWithContent = row ? row.total : 0;

      // Today's views
      db.get(
        "SELECT COUNT(*) as total FROM analytics WHERE event_type = 'product_view' AND DATE(created_at) = DATE('now')",
        (err, row) => {
          stats.todayViews = row ? row.total : 0;

          // Top products
          db.all(
            `SELECT p.product_name, p.id, COUNT(a.id) as views 
             FROM analytics a 
             JOIN products p ON a.product_id = p.id 
             WHERE a.event_type = 'product_view' 
             GROUP BY a.product_id 
             ORDER BY views DESC 
             LIMIT 5`,
            (err, rows) => {
              stats.topProducts = rows || [];
              res.json(stats);
            }
          );
        }
      );
    });
  });
});

// ==================== IMPORT LOGS ====================

app.get('/api/admin/import-logs', authenticateToken, (req, res) => {
  importer.getImportHistory(20)
    .then(logs => res.json(logs))
    .catch(err => res.status(500).json({ error: err.message }));
});

app.get('/api/admin/last-sync', authenticateToken, (req, res) => {
  importer.getLastSyncTime()
    .then(lastSync => res.json({ lastSync }))
    .catch(err => res.status(500).json({ error: err.message }));
});

// ==================== NEWSLETTER ====================

app.post('/api/newsletter/subscribe', (req, res) => {
  const { email } = req.body;

  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ error: 'Valid email required' });
  }

  db.run(
    'INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)',
    [email],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true, message: 'Subscribed successfully' });
    }
  );
});

// Get subscribers (admin only)
app.get('/api/admin/newsletter/subscribers', authenticateToken, (req, res) => {
  db.all('SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// ==================== WISHLIST ====================

app.post('/api/wishlist/add', (req, res) => {
  const { sessionId, productId } = req.body;

  if (!sessionId || !productId) {
    return res.status(400).json({ error: 'Session ID and Product ID required' });
  }

  db.run(
    'INSERT OR IGNORE INTO wishlist (session_id, product_id) VALUES (?, ?)',
    [sessionId, productId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true });
    }
  );
});

app.delete('/api/wishlist/remove/:sessionId/:productId', (req, res) => {
  const { sessionId, productId } = req.params;

  db.run(
    'DELETE FROM wishlist WHERE session_id = ? AND product_id = ?',
    [sessionId, productId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true });
    }
  );
});

app.get('/api/wishlist/:sessionId', (req, res) => {
  const { sessionId } = req.params;

  db.all(
    `SELECT w.*, p.product_name, p.product_image, p.price, p.affiliate_url 
     FROM wishlist w 
     JOIN products p ON w.product_id = p.id 
     WHERE w.session_id = ? AND p.status = ?`,
    [sessionId, 'active'],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// ==================== BLOG ====================

app.get('/api/blog', (req, res) => {
  const { status = 'published' } = req.query;
  
  db.all(
    'SELECT * FROM blog_posts WHERE status = ? ORDER BY created_at DESC LIMIT 20',
    [status],
    (err, posts) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(posts);
    }
  );
});

app.get('/api/blog/:slug', (req, res) => {
  const { slug } = req.params;

  db.get('SELECT * FROM blog_posts WHERE slug = ?', [slug], (err, post) => {
    if (err || !post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Increment views
    db.run('UPDATE blog_posts SET views = views + 1 WHERE id = ?', [post.id]);

    res.json(post);
  });
});

// Create blog post (admin)
app.post('/api/admin/blog', authenticateToken, (req, res) => {
  const { title, slug, content, excerpt, featured_image, category, tags, seo_title, seo_description, status = 'draft' } = req.body;

  db.run(
    `INSERT INTO blog_posts (title, slug, content, excerpt, featured_image, category, tags, seo_title, seo_description, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, slug, content, excerpt, featured_image, category, tags, seo_title, seo_description, status],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true, id: this.lastID });
    }
  );
});

// ==================== SETTINGS ====================

app.get('/api/settings', (req, res) => {
  db.all('SELECT * FROM settings', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    const settings = {};
    rows.forEach(row => {
      settings[row.key] = row.value;
    });
    
    res.json(settings);
  });
});

app.put('/api/admin/settings/:key', authenticateToken, (req, res) => {
  const { key } = req.params;
  const { value } = req.body;

  db.run(
    'UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?',
    [value, key],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true });
    }
  );
});

// ==================== SITEMAP & SEO ====================

app.get('/sitemap.xml', (req, res) => {
  res.header('Content-Type', 'application/xml');
  
  db.all('SELECT * FROM products WHERE status = ?', ['active'], (err, products) => {
    if (err) {
      return res.status(500).send('Error');
    }

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://kidsmall.com/</loc>
    <priority>1.0</priority>
  </url>`;

    products.forEach(product => {
      xml += `
  <url>
    <loc>https://kidsmall.com/product/${product.id}</loc>
    <lastmod>${product.updated_at}</lastmod>
    <priority>0.8</priority>
  </url>`;
    });

    xml += '\n</urlset>';
    res.send(xml);
  });
});

app.get('/robots.txt', (req, res) => {
  res.header('Content-Type', 'text/plain');
  res.send(`User-agent: *
Allow: /
Sitemap: https://kidsmall.com/sitemap.xml`);
});

// ==================== SPA FALLBACK ====================

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});

// ==================== AUTO SYNC CRON ====================

// Run auto sync every 24 hours at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('Running scheduled product sync...');
  try {
    const sitemapUrl = process.env.SITEMAP_URL || 'https://rforrabbit.com/sitemap.xml';
    await importer.importProducts(sitemapUrl);
    console.log('Scheduled sync completed');
  } catch (error) {
    console.error('Scheduled sync failed:', error.message);
  }
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log(`🚀 KiduMall Baby Store API running on port ${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
