import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertTriangle, CheckCircle, Info, ExternalLink } from 'lucide-react';
import clsx from 'clsx';

export default function HomePage() {
  const [inputType, setInputType] = useState('text');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [loadingStep, setLoadingStep] = useState('');
  const [reportData, setReportData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please provide content to check.');
      return;
    }
    
    setError(null);
    setLoading(true);
    setReportData(null); // Clear previous results
    setLoadingStep('Fetching sources...');
    
    const stepInterval = setInterval(() => {
      setLoadingStep(prev => 
        prev === 'Fetching sources...' ? 'Comparing text...' : 
        prev === 'Comparing text...' ? 'Building report...' : prev
      );
    }, 4000);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${apiUrl}/api/check`, {
        type: inputType,
        content: content
      });
      clearInterval(stepInterval);
      setReportData(response.data);
    } catch (err) {
      clearInterval(stepInterval);
      setError(err.response?.data?.error || 'An error occurred during plagiarism check.');
    } finally {
      setLoading(false);
    }
  };

  const renderRightPanel = () => {
    if (loading) {
      return (
        <div className="flex-1 w-full border border-ayur-forest/30 rounded-[2rem] flex flex-col items-center justify-center text-ayur-cream p-8">
          <Loader2 className="w-12 h-12 animate-spin mb-4 text-ayur-cream opacity-80" />
          <h3 className="text-xl font-serif text-ayur-cream">{loadingStep}</h3>
          <p className="text-ayur-cream/60 mt-2 text-sm">Estimated time: ~15-30s</p>
        </div>
      );
    }

    if (!reportData) {
      // Empty outline state as seen in the image
      return (
        <div className="flex-1 w-full border border-ayur-forest rounded-[2rem] flex items-center justify-center p-8 text-center text-ayur-forest/50 text-lg font-serif">
        </div>
      );
    }

    // Results state
    const { overall_score, matches } = reportData;
    let scoreColor = "text-green-600";
    let scoreBg = "bg-green-100";
    let StatusIcon = CheckCircle;
    let statusText = "Low Risk";

    if (overall_score > 30 && overall_score <= 60) {
      scoreColor = "text-yellow-600";
      scoreBg = "bg-yellow-100";
      StatusIcon = Info;
      statusText = "Moderate Risk";
    } else if (overall_score > 60) {
      scoreColor = "text-red-600";
      scoreBg = "bg-red-100";
      StatusIcon = AlertTriangle;
      statusText = "High Risk";
    }

    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex-1 w-full bg-ayur-cream rounded-[2rem] p-6 md:p-8 flex flex-col text-ayur-green overflow-hidden shadow-2xl"
      >
        <h2 className="text-2xl font-serif font-bold mb-6">Plagiarism Signal & Report</h2>
        
        <div className={clsx("flex items-center justify-between p-6 rounded-2xl mb-6 shadow-sm", scoreBg)}>
          <div>
            <p className="text-sm font-bold uppercase tracking-wider mb-1 opacity-70">Plagiarism Risk Score</p>
            <div className="flex items-center gap-2">
              <StatusIcon className={clsx("w-6 h-6", scoreColor)} />
              <span className={clsx("font-semibold", scoreColor)}>{statusText}</span>
            </div>
          </div>
          <div className={clsx("text-5xl font-serif font-bold", scoreColor)}>
            {overall_score}%
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-white/50 rounded-2xl">
            <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
            <h3 className="text-xl font-serif font-bold text-green-800">No significant plagiarism detected</h3>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar pb-4">
            {matches.map((match, index) => {
              let severityColor = "text-green-700 bg-green-100";
              if (match.similarity > 30 && match.similarity <= 60) severityColor = "text-yellow-700 bg-yellow-100";
              else if (match.similarity > 60) severityColor = "text-red-700 bg-red-100";

              return (
                <div key={index} className="bg-white rounded-xl p-5 shadow-sm border border-ayur-green/10">
                  <div className="flex justify-between items-start mb-3 gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-ayur-green/60 mb-1">{match.source_name}</div>
                      <h4 className="font-serif font-bold text-lg leading-snug">{match.source_title}</h4>
                    </div>
                    <div className={clsx("px-2.5 py-1 rounded-md font-bold text-sm shrink-0", severityColor)}>
                      {match.similarity}%
                    </div>
                  </div>
                  
                  <div className="bg-ayur-input/30 p-3 rounded-lg mb-3 border border-ayur-gold/20 flex flex-col gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ayur-gold mb-1 block">Your Text:</span>
                      <p className="italic text-sm text-ayur-green/80 font-serif border-l-2 border-ayur-gold pl-3">
                        "{match.matched_text}"
                      </p>
                    </div>
                    {match.source_snippet && (
                      <div className="mt-1 pt-2 border-t border-ayur-forest/10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-red-500/70 mb-1 block">Found In Source:</span>
                        <p className="italic text-sm text-red-900/70 font-serif border-l-2 border-red-400 pl-3">
                          "{match.source_snippet}"
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-ayur-green/80">
                      <Info className="w-4 h-4 text-ayur-gold" />
                      {match.explanation}
                    </div>
                    {match.source_url !== 'Local Corpus' && (
                      <a href={match.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-bold text-ayur-green hover:underline">
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-ayur-green p-6 md:p-10 flex justify-center items-start">
      <div className="w-full max-w-[1400px] flex flex-col gap-6 mt-4">
        
        {/* Top Banner */}
        <div className="bg-ayur-cream rounded-[2rem] p-10 md:p-14 shadow-lg w-full">
          <h1 className="text-4xl md:text-5xl font-serif text-ayur-green font-semibold mb-4 tracking-wide">
            Ayurvedic Plagiarism Detector
          </h1>
          <p className="text-lg md:text-xl text-ayur-green/70 font-serif max-w-4xl">
            Analyze Ayurvedic research text against open academic sources and classical Ayurveda corpora.
          </p>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col lg:flex-row gap-6 w-full items-stretch">
          
          {/* Left Panel (Input) */}
          <div className="lg:w-[60%] bg-ayur-cream rounded-[2rem] p-8 md:p-10 shadow-lg flex flex-col">
            
            {/* Toggle */}
            <div className="flex items-center gap-3 mb-8">
              <button
                onClick={() => { setInputType('text'); setContent(''); setError(null); setReportData(null); }}
                className={clsx(
                  "px-8 py-2.5 rounded-full font-serif font-bold text-[15px] transition-all",
                  inputType === 'text' 
                    ? "bg-ayur-green text-ayur-cream shadow-md" 
                    : "text-ayur-green/50 hover:text-ayur-green"
                )}
              >
                Paste Text
              </button>
              <button
                onClick={() => { setInputType('url'); setContent(''); setError(null); setReportData(null); }}
                className={clsx(
                  "px-8 py-2.5 rounded-full font-serif font-bold text-[15px] transition-all",
                  inputType === 'url' 
                    ? "bg-ayur-green text-ayur-cream shadow-md" 
                    : "text-ayur-green/50 hover:text-ayur-green"
                )}
              >
                Enter URL
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 h-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={inputType}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 flex flex-col min-h-[350px]"
                >
                  {inputType === 'text' ? (
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Paste Ayurvedic article text here..."
                      className="w-full h-full min-h-[350px] p-6 bg-ayur-input rounded-[1.5rem] border-none focus:ring-0 outline-none resize-none font-serif text-ayur-green placeholder:text-ayur-green/40 text-lg shadow-inner"
                      disabled={loading}
                    />
                  ) : (
                    <input
                      type="url"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="https://example.com/ayurveda-article"
                      className="w-full p-6 bg-ayur-input rounded-[1.5rem] border-none focus:ring-0 outline-none font-serif text-ayur-green placeholder:text-ayur-green/40 text-lg shadow-inner"
                      disabled={loading}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {error && (
                <div className="mt-4 text-red-700 bg-red-100 p-4 rounded-xl text-sm font-medium border border-red-200">
                  {error}
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={loading || !content.trim()}
                  className="bg-ayur-green text-ayur-cream px-10 py-3.5 rounded-full font-serif font-bold text-lg hover:bg-ayur-forest transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[200px]"
                >
                  {loading ? 'Processing...' : 'Analyze Text'}
                </button>
              </div>
            </form>
          </div>

          {/* Right Panel (Results / Placeholder) */}
          <div className="lg:w-[40%] flex flex-col h-full">
            {renderRightPanel()}
          </div>

        </div>
      </div>
    </div>
  );
}
