import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Search, Link as LinkIcon, FileText, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default function InputPage({ setReportData }) {
  const [inputType, setInputType] = useState('text');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [loadingStep, setLoadingStep] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please provide content to check.');
      return;
    }
    
    setError(null);
    setLoading(true);
    setLoadingStep('Fetching sources...');
    
    const stepInterval = setInterval(() => {
      setLoadingStep(prev => 
        prev === 'Fetching sources...' ? 'Comparing text...' : 
        prev === 'Comparing text...' ? 'Building report...' : prev
      );
    }, 4000);

    try {
      const response = await axios.post('http://localhost:5000/api/check', {
        type: inputType,
        content: content
      });
      clearInterval(stepInterval);
      setReportData(response.data);
      navigate('/results');
    } catch (err) {
      clearInterval(stepInterval);
      setError(err.response?.data?.error || 'An error occurred during plagiarism check.');
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      <div className="text-center mb-12 mt-8">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-ayur-green rounded-full shadow-lg">
            <Leaf className="w-8 h-8 text-ayur-gold" />
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-ayur-green mb-4">
          VedaCheck
        </h1>
        <p className="text-lg text-ayur-lightGreen max-w-xl mx-auto">
          The premier plagiarism detection tool for Ayurvedic research content, verifying against classical texts and modern journals.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-ayur-gold/20">
        <div className="flex border-b border-ayur-green/10">
          <button
            onClick={() => { setInputType('text'); setContent(''); setError(null); }}
            className={clsx(
              "flex-1 py-4 flex items-center justify-center gap-2 font-semibold transition-colors duration-300",
              inputType === 'text' ? "bg-ayur-green text-ayur-cream" : "text-ayur-forest hover:bg-ayur-cream"
            )}
          >
            <FileText className="w-5 h-5" /> Paste Text
          </button>
          <button
            onClick={() => { setInputType('url'); setContent(''); setError(null); }}
            className={clsx(
              "flex-1 py-4 flex items-center justify-center gap-2 font-semibold transition-colors duration-300",
              inputType === 'url' ? "bg-ayur-green text-ayur-cream" : "text-ayur-forest hover:bg-ayur-cream"
            )}
          >
            <LinkIcon className="w-5 h-5" /> Enter URL
          </button>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={inputType}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                {inputType === 'text' ? (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Paste your Ayurvedic research article here..."
                    className="w-full h-64 p-4 border border-ayur-green/20 rounded-xl focus:ring-2 focus:ring-ayur-gold focus:border-transparent outline-none resize-none font-sans text-ayur-green placeholder:text-ayur-green/40 transition-shadow bg-transparent"
                    disabled={loading}
                  />
                ) : (
                  <input
                    type="url"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="https://example.com/ayurveda-article"
                    className="w-full p-4 border border-ayur-green/20 rounded-xl focus:ring-2 focus:ring-ayur-gold focus:border-transparent outline-none font-sans text-ayur-green placeholder:text-ayur-green/40 transition-shadow bg-transparent"
                    disabled={loading}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                className="text-red-600 bg-red-50 p-4 rounded-lg text-sm border border-red-200"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ayur-green text-ayur-gold font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-ayur-forest transition-colors shadow-lg disabled:opacity-80 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="flex flex-col items-start ml-2 text-left">
                    <span>{loadingStep}</span>
                    <span className="text-xs text-ayur-gold/70 font-normal">Est. time: ~15-30s</span>
                  </span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Check for Plagiarism
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
