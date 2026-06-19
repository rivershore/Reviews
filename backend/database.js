/**
 * Database Configuration and Initialization
 * KiduMall Baby Store - SQLite Database Setup
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'kidsmall.db');

// Create database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to SQLite database:', DB_PATH);
    initializeDatabase();
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

function initializeDatabase() {
  // Users table (Admin only)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating users table:', err);
    else console.log('Users table ready');
  });

  // Products table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id TEXT UNIQUE,
      product_name TEXT NOT NULL,
      brand TEXT,
      category TEXT,
      description TEXT,
      features TEXT,
      price REAL,
      original_price REAL,
      discount REAL,
      product_url TEXT,
      affiliate_url TEXT,
      product_image TEXT,
      gallery_images TEXT,
      rating REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      seo_title TEXT,
      seo_description TEXT,
      seo_keywords TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating products table:', err);
    else console.log('Products table ready');
  });

  // AI Content table
  db.run(`
    CREATE TABLE IF NOT EXISTS ai_content (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      facebook_post TEXT,
      instagram_caption TEXT,
      linkedin_post TEXT,
      pinterest_description TEXT,
      twitter_post TEXT,
      whatsapp_message TEXT,
      hashtags TEXT,
      review_article TEXT,
      buying_guide TEXT,
      comparison_article TEXT,
      faq_content TEXT,
      generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating ai_content table:', err);
    else console.log('AI Content table ready');
  });

  // Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      parent_id INTEGER,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `, (err) => {
    if (err) console.error('Error creating categories table:', err);
    else console.log('Categories table ready');
  });

  // Brands table
  db.run(`
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      logo TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating brands table:', err);
    else console.log('Brands table ready');
  });

  // Blog posts table
  db.run(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      content TEXT,
      excerpt TEXT,
      featured_image TEXT,
      author_id INTEGER,
      category TEXT,
      tags TEXT,
      seo_title TEXT,
      seo_description TEXT,
      status TEXT DEFAULT 'draft',
      views INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `, (err) => {
    if (err) console.error('Error creating blog_posts table:', err);
    else console.log('Blog Posts table ready');
  });

  // Analytics table
  db.run(`
    CREATE TABLE IF NOT EXISTS analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      product_id INTEGER,
      user_ip TEXT,
      user_agent TEXT,
      referrer TEXT,
      metadata TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    )
  `, (err) => {
    if (err) console.error('Error creating analytics table:', err);
    else console.log('Analytics table ready');
  });

  // Wishlist table
  db.run(`
    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(session_id, product_id)
    )
  `, (err) => {
    if (err) console.error('Error creating wishlist table:', err);
    else console.log('Wishlist table ready');
  });

  // Newsletter subscribers table
  db.run(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'active'
    )
  `, (err) => {
    if (err) console.error('Error creating newsletter_subscribers table:', err);
    else console.log('Newsletter Subscribers table ready');
  });

  // Import logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS import_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      import_type TEXT NOT NULL,
      status TEXT NOT NULL,
      products_imported INTEGER DEFAULT 0,
      products_updated INTEGER DEFAULT 0,
      products_failed INTEGER DEFAULT 0,
      error_message TEXT,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME
    )
  `, (err) => {
    if (err) console.error('Error creating import_logs table:', err);
    else console.log('Import Logs table ready');
  });

  // Settings table
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating settings table:', err);
    else {
      console.log('Settings table ready');
      createDefaultAdmin();
      createDefaultSettings();
    }
  });
}

async function createDefaultAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kidsmall.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  
  try {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    db.get('SELECT id FROM users WHERE email = ?', [adminEmail], (err, row) => {
      if (err) {
        console.error('Error checking admin user:', err);
        return;
      }
      
      if (!row) {
        db.run(
          'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
          [adminEmail, hashedPassword, 'admin'],
          (err) => {
            if (err) console.error('Error creating admin user:', err);
            else console.log('Default admin user created');
          }
        );
      } else {
        console.log('Admin user already exists');
      }
    });
  } catch (error) {
    console.error('Error hashing password:', error);
  }
}

function createDefaultSettings() {
  const defaultSettings = [
    { key: 'store_name', value: 'KiduMall Baby Store' },
    { key: 'tagline', value: 'Premium Baby Products for Modern Parents' },
    { key: 'primary_color', value: '#2563EB' },
    { key: 'secondary_color', value: '#10B981' },
    { key: 'accent_color', value: '#F59E0B' },
    { key: 'sitemap_url', value: process.env.SITEMAP_URL || 'https://rforrabbit.com/sitemap.xml' },
    { key: 'affiliate_prefix', value: process.env.AFFILIATE_PREFIX || 'https://r31.gotrackier.io/t/MTkxXzI/?url=' },
    { key: 'last_sync_time', value: null },
    { key: 'auto_sync_enabled', value: 'true' },
    { key: 'auto_sync_interval', value: '24' } // hours
  ];

  defaultSettings.forEach(setting => {
    db.run(
      'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      [setting.key, setting.value]
    );
  });
  
  console.log('Default settings created');
}

module.exports = db;
