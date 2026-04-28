const axios = require('axios');

async function searchDOAJ(chunk) {
  try {
    const query = chunk.split(' ').slice(0, 10).join(' ');
    const url = `https://doaj.org/api/search/articles/${encodeURIComponent(query)}`;
    const response = await axios.get(url, {
      params: {
        _source: 'bibjson.title,bibjson.abstract,bibjson.link',
        pageSize: 5
      },
      timeout: 5000
    });

    const results = [];
    const hits = response.data?.results || [];
    for (const hit of hits) {
      const bibjson = hit.bibjson || {};
      const title = bibjson.title || '';
      const abstract = bibjson.abstract || '';
      const links = bibjson.link || [];
      let linkUrl = '';
      if (links.length > 0) {
        linkUrl = links[0].url;
      }

      results.push({
        source_title: title,
        source_url: linkUrl || 'https://doaj.org',
        source_name: "DOAJ",
        text_to_compare: title + " " + abstract
      });
    }
    return results;
  } catch (error) {
    console.error("DOAJ API Error:", error.message);
    return [];
  }
}

module.exports = { searchDOAJ };
