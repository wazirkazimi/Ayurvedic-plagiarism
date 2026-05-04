# VedaCheck - Ayurvedic Plagiarism Detector

VedaCheck is a highly specialized, web-based plagiarism detection tool tailored strictly for Ayurvedic research content. Unlike standard AI-detectors or generic plagiarism scanners, VedaCheck is engineered with a proprietary algorithm to cross-reference academic articles, clinical trials, and classical Sanskrit translations to identify uncredited duplications within the Ayurvedic domain.

## Links
- **Live Demo:** [https://ayurvedic-plagiarism.vercel.app/](https://ayurvedic-plagiarism.vercel.app/)
- **GitHub Repository:** [https://github.com/wazirkazimi/Ayurvedic-plagiarism](https://github.com/wazirkazimi/Ayurvedic-plagiarism)

## Core Features
- **Quad-API Domain Filtering**: Automatically searches four distinct databases simultaneously:
  1. **PubMed API** (Strictly filtered for Ayurveda)
  2. **DOAJ** (Directory of Open Access Journals)
  3. **NLM India** (Targeted queries for Indian Medical affiliations)
  4. **JAIMS** (Journal of Ayurveda and Integrative Medicine)
- **Classical Text Indexing**: Cross-references input against a pre-indexed local corpus of classical texts, including translations from the *Charaka Samhita* and *Sushruta Samhita*.
- **Zero False-Positives Algorithm**: Employs strict mathematical gates to ignore standalone Ayurvedic terminology (e.g., "Vata Dosha") and standard academic boilerplate, ensuring only deliberate plagiarism is flagged.
- **Dynamic URL Extraction & Smart Sampling**: Users can paste a direct URL. The backend extracts the pure text and uses "Smart Distributed Sampling" to skip generic headers, author affiliations, and footers, guaranteeing the engine analyzes the true core of the article.
- **Side-by-Side Visual Proof**: The UI doesn't just provide an arbitrary percentage; it explicitly extracts and displays the exact text snippet from the published journal side-by-side with the user's text, visually proving *why* the text was flagged.

## Technology Stack
- **Frontend**: React (Vite), Tailwind CSS v3, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, Axios, Cheerio.
- **Extraction & Processing**:
  - `@mozilla/readability` & `jsdom` (URL content extraction)
  - `string-similarity` (Dice's Coefficient algorithm for mathematical text overlap)

## How It Works
1. **Input Extraction**: The user submits raw text or a URL.
2. **Smart Chunking**: The text is broken down into surgical chunks. Sentences under 5 words or 35 characters are discarded to prevent false positives on basic terminology.
3. **Parallel API Querying**: The chunks are queried concurrently across the 4 database APIs and the local corpus, utilizing strict timeout handling and NCBI API compliance measures to prevent `429 Too Many Requests` bottlenecks.
4. **Similarity Scoring**: A string-similarity algorithm calculates the precise overlap. Overlap below a strict 50% threshold is discarded to forgive standard academic phrasing.
5. **Signal Generation**: The engine flags the plagiarized chunks, extracts the exact source snippet for comparison, removes duplicates, and returns a comprehensive Plagiarism Report to the UI.

## Running Locally

### Prerequisites
- Node.js (v18 or higher)

### 1. Setup the Backend
Open a terminal in the root directory and start the Express server:
```bash
cd server
npm install
node server.js
```
*The backend server will start running on `http://localhost:5000`.*

### 2. Setup the Frontend
Open a **second** terminal window and start the Vite development server:
```bash
cd client
npm install
npm run dev
```
*The React application will open on `http://localhost:5173`.*

---
*Built to uphold academic integrity and transparency in Ayurvedic Research.*
