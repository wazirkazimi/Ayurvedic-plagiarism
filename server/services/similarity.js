const stringSimilarity = require('string-similarity');
const { searchPubMed } = require('./pubmed');
const { searchDOAJ } = require('./doaj');
const { searchJAIMS } = require('./jaims');
const { searchNLMIndia } = require('./nlm_india');
const fs = require('fs');
const path = require('path');

let classicalCorpus = [];
try {
  const corpusPath = path.join(__dirname, '../corpus/classical.json');
  if (fs.existsSync(corpusPath)) {
    classicalCorpus = JSON.parse(fs.readFileSync(corpusPath, 'utf-8'));
  }
} catch (e) {
  console.error("Failed to load classical corpus", e);
}

function chunkText(text, windowSize = 1) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks = [];
  for (let i = 0; i < sentences.length; i += Math.max(1, windowSize)) {
    const chunk = sentences.slice(i, i + windowSize).join(' ').trim();
    if (chunk.split(' ').length >= 5 && chunk.length > 35) {
      chunks.push(chunk);
    }
  }
  return chunks;
}

function computeCosineSimilarity(chunk, text2) {
  if (!text2) return { sim: 0, snippet: '' };
  // If text2 is long, break it into chunks to compare against the chunk window
  const sentences2 = text2.match(/[^.!?]+[.!?]+/g) || [text2];
  const chunks2 = [];
  for (let i = 0; i < sentences2.length; i += 2) {
    chunks2.push(sentences2.slice(i, i + 3).join(' ').trim());
  }
  
  let maxSim = stringSimilarity.compareTwoStrings(chunk.toLowerCase(), text2.toLowerCase());
  let bestSnippet = text2;
  
  for (const c of chunks2) {
    if (c.length > 10) {
      const sim = stringSimilarity.compareTwoStrings(chunk.toLowerCase(), c.toLowerCase());
      if (sim > maxSim) {
        maxSim = sim;
        bestSnippet = c;
      }
    }
  }
  return { sim: maxSim, snippet: bestSnippet };
}

async function checkPlagiarism(text) {
  const chunks = chunkText(text, 1);
  const matches = [];
  // Raise threshold to 50% to prevent false positives on common terms
  const THRESHOLD = 0.5; 

  // Sample up to 10 chunks evenly distributed from the text to skip generic headers
  const processingChunks = [];
  const step = Math.max(1, Math.floor(chunks.length / 10));
  // Start from index 2 to skip title/authors if possible
  for (let i = Math.min(2, chunks.length - 1); i < chunks.length && processingChunks.length < 10; i += step) {
    processingChunks.push(chunks[i]);
  }

  for (const chunk of processingChunks) {
    for (const item of classicalCorpus) {
      const { sim, snippet } = computeCosineSimilarity(chunk, item.text);
      if (sim > THRESHOLD) {
        const simPercentage = Math.round(sim * 100);
        let explanation = 'Moderate similarity with traditional Ayurvedic concepts from classical texts.';
        if (simPercentage > 75) {
            explanation = `PLAGIARISM SIGNAL: Exact or near-exact match with a classical Ayurvedic verse. Unless explicitly quoted, this signals uncredited duplication from traditional corpora.`;
        }
        
        matches.push({
          matched_text: chunk,
          source_snippet: snippet,
          source_title: item.title + (item.chapter ? ` - ${item.chapter}` : ''),
          source_url: 'Local Corpus',
          source_name: 'Classical Texts',
          similarity: simPercentage,
          explanation: explanation
        });
      }
    }

    const [pmcResults, doajResults, jaimsResults, nlmResults] = await Promise.all([
      searchPubMed(chunk),
      searchDOAJ(chunk),
      searchJAIMS(chunk),
      searchNLMIndia(chunk)
    ]);

    const onlineSources = [...pmcResults, ...doajResults, ...jaimsResults, ...nlmResults];
    for (const source of onlineSources) {
      if (source.text_to_compare) {
        const { sim, snippet } = computeCosineSimilarity(chunk, source.text_to_compare);
        if (sim > THRESHOLD) {
          const simPercentage = Math.round(sim * 100);
          let explanation = `Moderate overlap. Parts of this text repeat in an Ayurvedic domain article from ${source.source_name}.`;
          
          if (simPercentage > 85) {
            explanation = `PLAGIARISM SIGNAL: Direct verbatim duplication. This exact text repeats itself in another article within the Ayurvedic domain (${source.source_name}), strongly suggesting direct copy-pasting.`;
          } else if (simPercentage > 60) {
            explanation = `PLAGIARISM SIGNAL: High structural and phrasing overlap detected with an existing article in ${source.source_name}. This signals heavy paraphrasing or direct lifting of ideas.`;
          }

          matches.push({
            matched_text: chunk,
            source_snippet: snippet,
            source_title: source.source_title,
            source_url: source.source_url,
            source_name: source.source_name,
            similarity: simPercentage,
            explanation: explanation
          });
        }
      }
    }
  }

  const uniqueMatchesMap = new Map();
  for (const match of matches) {
    const key = match.source_title + match.matched_text;
    if (!uniqueMatchesMap.has(key) || uniqueMatchesMap.get(key).similarity < match.similarity) {
      uniqueMatchesMap.set(key, match);
    }
  }

  const finalMatches = Array.from(uniqueMatchesMap.values())
    .sort((a, b) => b.similarity - a.similarity);

  let overall_score = 0;
  if (finalMatches.length > 0) {
    overall_score = finalMatches[0].similarity;
  }

  return {
    overall_score,
    matches: finalMatches
  };
}

module.exports = { checkPlagiarism, chunkText };
