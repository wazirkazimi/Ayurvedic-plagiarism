import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, ArrowLeft, ExternalLink } from 'lucide-react';
import clsx from 'clsx';

export default function ResultsPage({ reportData, setReportData }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!reportData) {
      navigate('/');
    }
  }, [reportData, navigate]);

  if (!reportData) return null;

  const { overall_score, matches } = reportData;

  let scoreColor = "text-green-500";
  let scoreBg = "bg-green-50";
  let scoreBorder = "border-green-200";
  let StatusIcon = CheckCircle;
  let statusText = "Low Risk";

  if (overall_score > 30 && overall_score <= 60) {
    scoreColor = "text-yellow-500";
    scoreBg = "bg-yellow-50";
    scoreBorder = "border-yellow-200";
    StatusIcon = Info;
    statusText = "Moderate Risk";
  } else if (overall_score > 60) {
    scoreColor = "text-red-500";
    scoreBg = "bg-red-50";
    scoreBorder = "border-red-200";
    StatusIcon = AlertTriangle;
    statusText = "High Risk";
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button 
        onClick={() => {
          setReportData(null);
          navigate('/');
        }}
        className="flex items-center gap-2 text-ayur-lightGreen hover:text-ayur-green transition-colors mb-8 font-semibold"
      >
        <ArrowLeft className="w-5 h-5" /> Check Another Article
      </button>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl p-8 mb-12 border border-ayur-gold/20 flex flex-col md:flex-row items-center justify-between gap-8"
      >
        <div>
          <h2 className="text-3xl font-serif font-bold text-ayur-green mb-2">Similarity Report</h2>
          <p className="text-ayur-lightGreen">Analysis complete. Found {matches.length} potential matches.</p>
        </div>
        
        <div className={clsx("flex items-center gap-6 px-8 py-6 rounded-2xl border", scoreBg, scoreBorder)}>
          <div className="text-center">
            <div className={clsx("text-5xl font-bold font-serif mb-1", scoreColor)}>
              {overall_score}%
            </div>
            <div className={clsx("text-sm font-semibold uppercase tracking-wider flex items-center gap-1 justify-center", scoreColor)}>
              <StatusIcon className="w-4 h-4" /> {statusText}
            </div>
          </div>
        </div>
      </motion.div>

      {matches.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 rounded-2xl p-12 text-center"
        >
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-serif font-bold text-green-800 mb-2">No significant plagiarism detected</h3>
          <p className="text-green-600">This content appears to be largely original or properly cited.</p>
        </motion.div>
      ) : (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <h3 className="text-2xl font-serif font-bold text-ayur-green mb-6 border-b border-ayur-green/10 pb-4">Detailed Matches</h3>
          
          {matches.map((match, index) => {
            let severityColor = "text-green-600 bg-green-100";
            if (match.similarity > 30 && match.similarity <= 60) severityColor = "text-yellow-600 bg-yellow-100";
            else if (match.similarity > 60) severityColor = "text-red-600 bg-red-100";

            return (
              <motion.div 
                key={index}
                variants={itemVariants}
                className="bg-white rounded-xl shadow-md border border-ayur-gold/20 overflow-hidden"
              >
                <div className="flex flex-col md:flex-row border-b border-ayur-green/10">
                  <div className="p-4 flex-1">
                    <div className="text-xs font-semibold text-ayur-lightGreen uppercase tracking-wider mb-1">Source</div>
                    <div className="font-serif font-bold text-lg text-ayur-green leading-tight mb-2">
                      {match.source_title}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-ayur-gold">
                      <span className="font-semibold bg-ayur-green text-ayur-cream px-2 py-0.5 rounded text-xs">{match.source_name}</span>
                      {match.source_url !== 'Local Corpus' && (
                        <a href={match.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                          View Source <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="p-4 bg-ayur-cream/50 md:w-48 flex flex-col justify-center items-center border-t md:border-t-0 md:border-l border-ayur-green/10">
                    <div className="text-xs font-semibold text-ayur-lightGreen uppercase tracking-wider mb-1">Similarity</div>
                    <div className={clsx("px-3 py-1 rounded-full font-bold text-lg", severityColor)}>
                      {match.similarity}%
                    </div>
                  </div>
                </div>
                <div className="p-6 bg-ayur-cream/20">
                  <div className="text-xs font-semibold text-ayur-lightGreen uppercase tracking-wider mb-2">Matched Text</div>
                  <p className="text-ayur-green/80 italic border-l-4 border-ayur-gold pl-4 py-1 mb-4 leading-relaxed font-serif text-lg">
                    "{match.matched_text}"
                  </p>
                  <div className="flex items-start gap-2 text-sm text-ayur-lightGreen bg-white p-3 rounded border border-ayur-gold/10 inline-flex">
                    <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-ayur-gold" />
                    <span>{match.explanation}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
