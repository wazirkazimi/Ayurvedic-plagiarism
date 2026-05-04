const axios = require('axios');

async function searchPubMed(chunk) {
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi`;
    const cleanChunk = chunk.replace(/[^a-zA-Z0-9 ]/g, '').trim();
    const query = cleanChunk.split(' ').filter(Boolean).slice(0, 8).join(' ');
    if (!query) return [];

    const response = await axios.get(url, {
      params: {
        db: 'pmc',
        term: `"${query}" AND ayurveda`,
        retmax: 5,
        retmode: 'json',
        tool: 'vedacheck',
        email: 'test@example.com'
      },
      timeout: 15000
    });

    const idList = response.data?.esearchresult?.idlist || [];
    if (idList.length === 0) return [];

    await new Promise(resolve => setTimeout(resolve, 1000));
    const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi`;
    const summaryResponse = await axios.get(summaryUrl, {
      params: {
        db: 'pmc',
        id: idList.join(','),
        retmode: 'json',
        tool: 'vedacheck',
        email: 'test@example.com'
      },
      timeout: 15000
    });

    const results = [];
    for (const id of idList) {
      const item = summaryResponse.data?.result?.[id];
      if (item) {
        results.push({
          source_title: item.title,
          source_url: `https://www.ncbi.nlm.nih.gov/pmc/articles/${id}/`,
          source_name: "PubMed Central",
          text_to_compare: item.title + " " + (item.summary || "")
        });
      }
    }
    return results;
  } catch (error) {
    console.error("PubMed API Error:", error.message);
    return [];
  }
}

module.exports = { searchPubMed };
