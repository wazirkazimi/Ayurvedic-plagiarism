const axios = require('axios');
const cheerio = require('cheerio');

async function searchJAIMS(chunk) {
  try {
    const url = `https://jaims.in/jaims/search?query=${encodeURIComponent(chunk)}`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 5000
    });

    const $ = cheerio.load(response.data);
    const results = [];

    $('.article-list-item, .search-result-item').each((i, el) => {
      if (i >= 5) return;
      const titleEl = $(el).find('h3, .title, a').first();
      const title = titleEl.text().trim();
      let link = titleEl.attr('href') || titleEl.find('a').attr('href') || url;
      if (link && !link.startsWith('http')) {
        link = new URL(link, 'https://jaims.in').href;
      }
      const abstract = $(el).find('.abstract, p').text().trim();

      if (title) {
        results.push({
          source_title: title,
          source_url: link,
          source_name: "JAIMS",
          text_to_compare: title + " " + abstract
        });
      }
    });

    return results;
  } catch (error) {
    console.error("JAIMS Scraping Error:", error.message);
    return [];
  }
}

module.exports = { searchJAIMS };
