# VedaCheck - Ayurvedic Plagiarism Detector

VedaCheck is a specialized, web-based plagiarism detection tool tailored specifically for Ayurvedic research content. Unlike standard AI-detectors or generic plagiarism scanners, VedaCheck is engineered to strictly cross-reference academic articles, clinical trials, and classical Sanskrit translations to identify uncredited duplications within the Ayurvedic domain.

## Links
- **Live Demo:** [https://ayurvedic-plagiarism.vercel.app/](https://ayurvedic-plagiarism.vercel.app/)
- **GitHub Repository:** [https://github.com/wazirkazimi/Ayurvedic-plagiarism](https://github.com/wazirkazimi/Ayurvedic-plagiarism)

## Features
- **Strict Domain Filtering**: Automatically searches the PubMed Central and DOAJ (Directory of Open Access Journals) databases, strictly filtering queries to ensure matches are within Ayurvedic and alternative medicine publications.
- **Classical Text Indexing**: Cross-references input against a pre-indexed local corpus of classical texts, including translations from the *Charaka Samhita* and *Sushruta Samhita*.
- **Dynamic URL Extraction**: Users can paste a direct URL of an article. The backend simulates a browser environment, strips away ads/HTML using Mozilla's Readability engine, and extracts pure article text for scanning.
- **Plagiarism Signal Explanations**: Instead of just outputting a simple similarity percentage, the engine computes string similarity and returns an explicit signal explaining *why* the text was flagged (e.g., verbatim duplication vs. heavy paraphrasing).
- **Premium UI**: A responsive, single-page React interface featuring Framer Motion animations and a rich, dark-green academic aesthetic.

## Technology Stack
- **Frontend**: React (Vite), Tailwind CSS v3, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, Axios.
- **Extraction & Processing**:
  - `@mozilla/readability` & `jsdom` (URL content extraction)
  - `string-similarity` (Dice's Coefficient algorithm for mathematical text overlap)

## How It Works
1. **Input Extraction**: The user submits raw text or a URL (which is immediately parsed into raw text).
2. **Text Chunking**: The backend breaks the document down into surgical 1-sentence chunks.
3. **Parallel API Querying**: These chunks are formatted into highly specific search parameters and queried simultaneously across the PubMed API, the DOAJ API, and the local JSON corpus.
4. **Similarity Scoring**: A mathematical string-similarity algorithm calculates the precise overlap between the user's input and the database abstracts.
5. **Signal Generation**: Based on strict probability thresholds (e.g., >85% for verbatim copy-pasting), the engine flags the chunks, groups them, removes duplicates, and returns a clean, detailed Plagiarism Report to the UI.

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
