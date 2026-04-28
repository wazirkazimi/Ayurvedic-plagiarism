const axios = require('axios');

async function searchPubMed(chunk) {
  try {
    await new Promise(resolve => setTimeout(resolve, 350));
    
    const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi`;
    const response = await axios.get(url, {
      params: {
        db: 'pmc',
        term: `"${chunk.split(' ').slice(0, 10).join(' ')}" AND ayurveda`,
        retmax: 5,
        retmode: 'json'
      },
      timeout: 5000
    });

    const idList = response.data?.esearchresult?.idlist || [];
    if (idList.length === 0) return [];

    await new Promise(resolve => setTimeout(resolve, 350));
    const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi`;
    const summaryResponse = await axios.get(summaryUrl, {
      params: {
        db: 'pmc',
        id: idList.join(','),
        retmode: 'json'
      },
      timeout: 5000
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
