const axios = require('axios');
const cheerio = require('cheerio');

async function searchJAIMS(chunk) {
  try {
    const cleanChunk = chunk.replace(/[^a-zA-Z0-9 ]/g, '').trim();
    const query = cleanChunk.split(' ').filter(Boolean).slice(0, 8).join(' ');
    if (!query) return [];

    const url = `https://jaims.in/jaims/search/search?query=${encodeURIComponent(query)}`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);
    const results = [];

    $('.article-summary').each((i, el) => {
      if (i >= 3) return;
      const title = $(el).find('.article-title a').text().trim();
      const link = $(el).find('.article-title a').attr('href');
      const abstract = $(el).find('.abstract-text').text().trim();
      
      if (title && abstract) {
        results.push({
          source_title: title,
          source_url: link.startsWith('http') ? link : `https://jaims.in${link}`,
          source_name: 'JAIMS',
          text_to_compare: title + " " + abstract
        });
      }
    });
    
    return results;
  } catch (error) {
    // Silent catch for Cloudflare 403 blocks
    return [];
  }
}

module.exports = { searchJAIMS };
