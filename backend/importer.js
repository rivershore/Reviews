/**
 * Sitemap Importer Module
 * Fetches and parses sitemap.xml to import products
 */

const axios = require('axios');
const xml2js = require('xml2js');
const db = require('./database');

const AFFILIATE_PREFIX = process.env.AFFILIATE_PREFIX || 'https://r31.gotrackier.io/t/MTkxXzI/?url=';

class SitemapImporter {
  constructor() {
    this.parser = new xml2js.Parser();
  }

  async fetchSitemap(sitemapUrl) {
    try {
      console.log(`Fetching sitemap: ${sitemapUrl}`);
      const response = await axios.get(sitemapUrl, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; KiduMall Bot/1.0)'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching sitemap:', error.message);
      throw error;
    }
  }

  async parseSitemap(xmlData) {
    try {
      const result = await this.parser.parseStringPromise(xmlData);
      return result;
    } catch (error) {
      console.error('Error parsing XML:', error.message);
      throw error;
    }
  }

  extractUrls(sitemapData) {
    const urls = [];
    
    // Handle standard sitemap format
    if (sitemapData.urlset && sitemapData.urlset.url) {
      sitemapData.urlset.url.forEach(url => {
        if (url.loc && url.loc[0]) {
          urls.push(url.loc[0]);
        }
      });
    }
    
    // Handle sitemap index (nested sitemaps)
    if (sitemapData.sitemapindex && sitemapData.sitemapindex.sitemap) {
      sitemapData.sitemapindex.sitemap.forEach(sitemap => {
        if (sitemap.loc && sitemap.loc[0]) {
          urls.push(sitemap.loc[0]);
        }
      });
    }
    
    return urls;
  }

  isProductUrl(url) {
    // Check if URL is a product page
    const productPatterns = [
      /\/products\//i,
      /\/product\//i,
      /\/item\//i,
      /\?variant=/i,
      /\/p\//i
    ];
    
    return productPatterns.some(pattern => pattern.test(url));
  }

  async fetchProductData(url) {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; KiduMall Bot/1.0)'
        }
      });
      
      const html = response.data;
      const productData = this.extractProductFromHTML(html, url);
      
      return productData;
    } catch (error) {
      console.error(`Error fetching product data from ${url}:`, error.message);
      return null;
    }
  }

  extractProductFromHTML(html, url) {
    const productData = {
      product_url: url,
      affiliate_url: AFFILIATE_PREFIX + encodeURIComponent(url)
    };

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      productData.product_name = titleMatch[1].trim();
    }

    // Extract meta description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    if (descMatch) {
      productData.description = descMatch[1];
    }

    // Extract og:image
    const imageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
    if (imageMatch) {
      productData.product_image = imageMatch[1];
    }

    // Extract price if available
    const priceMatch = html.match(/["']price["']\s*[:=]\s*["']?([\d.]+)["']/i);
    if (priceMatch) {
      productData.price = parseFloat(priceMatch[1]);
    }

    // Try to extract brand
    const brandMatch = html.match(/<meta[^>]*property=["']product:brand["'][^>]*content=["']([^"']+)["']/i);
    if (brandMatch) {
      productData.brand = brandMatch[1];
    }

    // Generate category from URL
    const urlParts = url.split('/');
    if (urlParts.includes('products')) {
      const categoryIndex = urlParts.indexOf('products') + 1;
      if (urlParts[categoryIndex]) {
        productData.category = urlParts[categoryIndex].replace(/-/g, ' ').toUpperCase();
      }
    }

    return productData;
  }

  async importProducts(sitemapUrl) {
    const logId = await this.createImportLog('sitemap');
    
    try {
      // Fetch and parse sitemap
      const xmlData = await this.fetchSitemap(sitemapUrl);
      const sitemapData = await this.parseSitemap(xmlData);
      const urls = this.extractUrls(sitemapData);
      
      console.log(`Found ${urls.length} URLs in sitemap`);
      
      let imported = 0;
      let updated = 0;
      let failed = 0;

      // Process product URLs
      for (const url of urls) {
        if (this.isProductUrl(url)) {
          try {
            const productData = await this.fetchProductData(url);
            
            if (productData && productData.product_name) {
              const result = await this.saveProduct(productData);
              if (result.action === 'insert') {
                imported++;
              } else if (result.action === 'update') {
                updated++;
              }
            } else {
              failed++;
            }
          } catch (error) {
            console.error(`Error processing ${url}:`, error.message);
            failed++;
          }
        }
      }

      await this.updateImportLog(logId, 'success', imported, updated, failed);
      await this.updateLastSyncTime();

      return {
        success: true,
        imported,
        updated,
        failed,
        total: urls.length
      };
    } catch (error) {
      await this.updateImportLog(logId, 'failed', 0, 0, 0, error.message);
      throw error;
    }
  }

  saveProduct(productData) {
    return new Promise((resolve, reject) => {
      const campaignId = this.generateCampaignId(productData.product_url);
      
      // Check if product exists
      db.get(
        'SELECT id FROM products WHERE campaign_id = ? OR product_url = ?',
        [campaignId, productData.product_url],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          const now = new Date().toISOString();
          
          if (row) {
            // Update existing product
            db.run(
              `UPDATE products SET
                product_name = ?,
                brand = ?,
                category = ?,
                description = ?,
                price = ?,
                product_image = ?,
                affiliate_url = ?,
                updated_at = ?
              WHERE id = ?`,
              [
                productData.product_name || row.product_name,
                productData.brand || row.brand,
                productData.category || row.category,
                productData.description || row.description,
                productData.price || row.price,
                productData.product_image || row.product_image,
                productData.affiliate_url || row.affiliate_url,
                now,
                row.id
              ],
              (err) => {
                if (err) reject(err);
                else resolve({ action: 'update', id: row.id });
              }
            );
          } else {
            // Insert new product
            db.run(
              `INSERT INTO products (
                campaign_id, product_name, brand, category, description,
                price, product_url, affiliate_url, product_image, status
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
              [
                campaignId,
                productData.product_name,
                productData.brand,
                productData.category,
                productData.description,
                productData.price,
                productData.product_url,
                productData.affiliate_url,
                productData.product_image
              ],
              function(err) {
                if (err) reject(err);
                else resolve({ action: 'insert', id: this.lastID });
              }
            );
          }
        }
      );
    });
  }

  generateCampaignId(url) {
    const crypto = require('crypto');
    return 'CMP_' + crypto.createHash('md5').update(url).digest('hex').substring(0, 12);
  }

  createImportLog(importType) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO import_logs (import_type, status) VALUES (?, ?)',
        [importType, 'in_progress'],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }

  updateImportLog(logId, status, imported, updated, failed, errorMessage = null) {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE import_logs SET
          status = ?,
          products_imported = ?,
          products_updated = ?,
          products_failed = ?,
          error_message = ?,
          completed_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
        [status, imported, updated, failed, errorMessage, logId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  updateLastSyncTime() {
    return new Promise((resolve, reject) => {
      db.run(
        "UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = 'last_sync_time'",
        [new Date().toISOString()],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  async getImportHistory(limit = 10) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM import_logs ORDER BY started_at DESC LIMIT ?',
        [limit],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  async getLastSyncTime() {
    return new Promise((resolve, reject) => {
      db.get(
        "SELECT value FROM settings WHERE key = 'last_sync_time'",
        (err, row) => {
          if (err) reject(err);
          else resolve(row ? row.value : null);
        }
      );
    });
  }
}

module.exports = new SitemapImporter();
