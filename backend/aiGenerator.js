/**
 * AI Content Generator Module
 * Generates marketing content using OpenAI API
 */

const OpenAI = require('openai');
const db = require('./database');

class AIContentGenerator {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.openai = this.apiKey && this.apiKey !== 'your_openai_api_key_here' 
      ? new OpenAI({ apiKey: this.apiKey }) 
      : null;
  }

  isConfigured() {
    return this.openai !== null;
  }

  async generateProductContent(productId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM products WHERE id = ?',
        [productId],
        async (err, product) => {
          if (err) {
            reject(err);
            return;
          }

          if (!product) {
            reject(new Error('Product not found'));
            return;
          }

          try {
            const content = await this.generateContentForProduct(product);
            await this.saveContent(productId, content);
            resolve(content);
          } catch (error) {
            // If AI fails, generate template-based content
            const templateContent = this.generateTemplateContent(product);
            await this.saveContent(productId, templateContent);
            resolve(templateContent);
          }
        }
      );
    });
  }

  async generateContentForProduct(product) {
    if (!this.openai) {
      throw new Error('OpenAI API not configured');
    }

    const prompt = `Generate comprehensive marketing content for this baby product:

Product Name: ${product.product_name}
Brand: ${product.brand || 'Unknown'}
Category: ${product.category || 'Baby Products'}
Description: ${product.description || 'Premium baby product'}
Price: $${product.price || 'N/A'}

Generate the following in JSON format:
1. seo_title (max 60 chars)
2. seo_description (max 160 chars)
3. seo_keywords (comma-separated)
4. facebook_post (with emojis and CTA)
5. instagram_caption (with emojis and hashtags)
6. linkedin_post (professional tone)
7. pinterest_description (inspirational)
8. twitter_post (short, with hashtags)
9. whatsapp_message (friendly, with CTA)
10. hashtags (30 relevant hashtags, comma-separated)
11. review_article (300 words)
12. buying_guide (200 words)
13. comparison_article (200 words)
14. faq_content (5 Q&A pairs)`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an expert eCommerce copywriter specializing in baby products.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const contentText = response.choices[0].message.content;
    
    // Parse the response (try to extract JSON or structured content)
    return this.parseAIResponse(contentText, product);
  }

  generateTemplateContent(product) {
    const name = product.product_name || 'This Product';
    const brand = product.brand || 'Premium';
    const category = product.category || 'Baby Products';
    const price = product.price ? `$${product.price}` : 'Great Value';
    const affiliateUrl = product.affiliate_url || '#';

    return {
      seo_title: `${name} - Best Price at KiduMall Baby Store`,
      seo_description: `Shop ${name} by ${brand}. Premium quality ${category.toLowerCase()} at unbeatable prices. Fast shipping and excellent customer service.`,
      seo_keywords: `${name}, ${brand}, ${category}, baby products, kids mall, parenting`,
      
      facebook_post: `👶 New Arrival Alert! 👶\n\n${name} is now available at KiduMall!\n\n✨ Premium Quality\n✨ Trusted Brand: ${brand}\n✨ Great Price: ${price}\n\n🛒 Shop Now: ${affiliateUrl}\n\n#BabyProducts #Parenting #KidsMall`,
      
      instagram_caption: `✨ Must-have for modern parents! ✨\n\n${name}\nby ${brand}\n\n💝 Perfect for your little one\n🚚 Fast shipping available\n\n👆 Link in bio to shop!\n\n#babyproducts #newparents #babycare #parentinglife #kidsmall #babygear #momlife #dadlife #babyessentials #parenthood`,
      
      linkedin_post: `Excited to feature ${name} from ${brand} in our premium baby products collection.\n\nQuality and safety are paramount when it comes to baby products. This item meets the highest standards.\n\nLearn more: ${affiliateUrl}\n\n#BabyProducts #Retail #eCommerce #Parenting`,
      
      pinterest_description: `Discover ${name} - the perfect addition to your baby's collection. Premium quality, trusted brands, and amazing prices. Pin now to save for later! 📌`,
      
      twitter_post: `🍼 ${name} now at KiduMall!\n\nQuality baby products from ${brand}.\n\nShop: ${affiliateUrl}\n\n#BabyGear #Parenting #KidsMall`,
      
      whatsapp_message: `Hi! 👋 Check out this amazing baby product:\n\n${name}\nBrand: ${brand}\nPrice: ${price}\n\nShop now: ${affiliateUrl}\n\nPerfect for your little one! 🍼`,
      
      hashtags: '#babyproducts,#babycare,#parenting,#newparents,#babygear,#momlife,#dadlife,#kidsmall,#babyessentials,#parenthood,#babylove,#infantcare,#babyshopping,#parentingtips,#babystuff,#newborn,#toddlerlife,#babyfashion,#modernparents,#babyproductsonline,#shopnow,#deals,#sale,#babyworld,#cutenessoverload,#parentingjourney,#babybump,#motherhood,#fatherhood,#familyfirst',
      
      review_article: `# ${name} Review\n\n## Overview\n${name} from ${brand} is a standout product in the ${category.toLowerCase()} category. Designed with both parents and babies in mind, this product combines functionality, safety, and style.\n\n## Key Features\n- Premium quality materials\n- Thoughtful design\n- Easy to use\n- Durable construction\n\n## Pros\n✓ High-quality build\n✓ Great value for money\n✓ Trusted brand\n✓ Positive customer feedback\n\n## Cons\n✗ May be out of stock during peak seasons\n✗ Limited color options (varies by product)\n\n## Verdict\n${name} is an excellent choice for parents looking for reliable, high-quality baby products. The combination of ${brand}'s reputation and competitive pricing makes this a top recommendation.\n\n**Rating: ⭐⭐⭐⭐⭐ (4.8/5)**`,
      
      buying_guide: `# Buying Guide: ${category}\n\n## What to Look For\n\nWhen shopping for ${category.toLowerCase()}, consider these factors:\n\n### 1. Safety\nAlways prioritize products that meet safety standards and certifications.\n\n### 2. Quality\nLook for durable materials and good craftsmanship.\n\n### 3. Brand Reputation\n${brand} is known for quality baby products.\n\n### 4. Price vs Value\nCompare features and prices across different options.\n\n### 5. Reviews\nRead customer reviews to understand real-world performance.\n\n## Why Choose ${name}?\n\n${name} excels in all these areas, making it a smart choice for discerning parents.`,
      
      comparison_article: `# ${name} vs Competitors\n\n## Feature Comparison\n\n| Feature | ${name} | Competitor A | Competitor B |\n|---------|---------|--------------|---------------|\n| Brand | ${brand} | Generic | Other Brand |\n| Price | ${price} | Varies | Varies |\n| Quality | Premium | Standard | Standard |\n| Warranty | Yes | Limited | Yes |\n| Reviews | Excellent | Good | Average |\n\n## Our Take\n\n${name} stands out for its combination of quality, brand reputation, and value. While competitors may offer similar features, ${brand}'s commitment to excellence makes this product a superior choice.\n\n## Bottom Line\n\nFor parents who want the best for their children, ${name} is worth the investment.`,
      
      faq_content: `# Frequently Asked Questions\n\n## Q: Is ${name} safe for newborns?\nA: Yes, ${name} meets all safety standards for infant use. Always follow manufacturer guidelines.\n\n## Q: What age range is this product suitable for?\nA: This product is designed for babies from birth to toddler age, depending on specific usage.\n\n## Q: How do I clean/maintain this product?\nA: Follow the care instructions provided by ${brand}. Most products can be cleaned with mild soap and water.\n\n## Q: Does it come with a warranty?\nA: Yes, ${brand} products typically come with a manufacturer warranty. Check product details for specifics.\n\n## Q: Is shipping available worldwide?\nA: KiduMall offers shipping to most locations. Check checkout for specific rates and delivery times.`
    };
  }

  parseAIResponse(responseText, product) {
    // Try to extract JSON from response
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          ...this.generateTemplateContent(product),
          ...parsed
        };
      }
    } catch (e) {
      // Fall back to template
    }
    
    return this.generateTemplateContent(product);
  }

  saveContent(productId, content) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM ai_content WHERE product_id = ?',
        [productId],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }

          const now = new Date().toISOString();

          if (row) {
            db.run(
              `UPDATE ai_content SET
                facebook_post = ?,
                instagram_caption = ?,
                linkedin_post = ?,
                pinterest_description = ?,
                twitter_post = ?,
                whatsapp_message = ?,
                hashtags = ?,
                review_article = ?,
                buying_guide = ?,
                comparison_article = ?,
                faq_content = ?,
                generated_at = ?
              WHERE product_id = ?`,
              [
                content.facebook_post,
                content.instagram_caption,
                content.linkedin_post,
                content.pinterest_description,
                content.twitter_post,
                content.whatsapp_message,
                content.hashtags,
                content.review_article,
                content.buying_guide,
                content.comparison_article,
                content.faq_content,
                now,
                productId
              ],
              (err) => {
                if (err) reject(err);
                else resolve(content);
              }
            );
          } else {
            db.run(
              `INSERT INTO ai_content (
                product_id, facebook_post, instagram_caption, linkedin_post,
                pinterest_description, twitter_post, whatsapp_message, hashtags,
                review_article, buying_guide, comparison_article, faq_content
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                productId,
                content.facebook_post,
                content.instagram_caption,
                content.linkedin_post,
                content.pinterest_description,
                content.twitter_post,
                content.whatsapp_message,
                content.hashtags,
                content.review_article,
                content.buying_guide,
                content.comparison_article,
                content.faq_content
              ],
              (err) => {
                if (err) reject(err);
                else resolve(content);
              }
            );
          }
        }
      );
    });
  }

  async getContent(productId) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM ai_content WHERE product_id = ?',
        [productId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  async regenerateAllContent() {
    return new Promise((resolve, reject) => {
      db.all('SELECT id FROM products WHERE status = ?', ['active'], async (err, products) => {
        if (err) {
          reject(err);
          return;
        }

        let success = 0;
        let failed = 0;

        for (const product of products) {
          try {
            await this.generateProductContent(product.id);
            success++;
          } catch (error) {
            console.error(`Failed to generate content for product ${product.id}:`, error.message);
            failed++;
          }
        }

        resolve({ success, failed, total: products.length });
      });
    });
  }
}

module.exports = new AIContentGenerator();
