const express = require('express');
const router = express.Router();
const { checkPlagiarism } = require('../services/similarity');
const { fetchUrlContent } = require('../services/readability');

router.post('/check', async (req, res) => {
  try {
    const { type, content } = req.body;
    let textToCheck = content;

    if (type === 'url') {
      try {
        textToCheck = await fetchUrlContent(content);
      } catch (error) {
        return res.status(400).json({ error: "Could not access article. Please paste the text directly." });
      }
    }

    if (!textToCheck || textToCheck.trim().length === 0) {
      return res.status(400).json({ error: "No text provided to check." });
    }

    const report = await checkPlagiarism(textToCheck);
    res.json(report);
  } catch (error) {
    console.error("Error in /check route:", error);
    res.status(500).json({ error: "Internal server error during plagiarism check." });
  }
});

module.exports = router;
