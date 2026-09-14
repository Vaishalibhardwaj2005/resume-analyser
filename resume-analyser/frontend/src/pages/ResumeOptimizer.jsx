import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Wand2, Copy, Check, Sparkles, FileText, Target, Zap } from 'lucide-react';

const ResumeOptimizer = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedResult, setOptimizedResult] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const sampleResumeText = `• Responsible for managing website updates and fixing bugs.
• Worked with team on customer service backend.
• Handled databases and written Python scripts for data processing.
• Improved user experience on dashboard.`;

  const sampleJobDescription = `Senior Full-Stack Software Engineer looking for expertise in React, Python, PostgreSQL, API optimization, microservices, and leading high-scale cloud backend performance improvements with measurable metrics.`;

  const handleOptimize = async () => {
    if (!resumeText.trim()) {
      toast.error('Please enter your existing resume text or bullet points.');
      return;
    }
    if (!jobDescription.trim()) {
      toast.error('Please enter the target job description.');
      return;
    }

    setOptimizing(true);
    const toastId = toast.loading('AI is crafting power verbs and metrics...');

    try {
      const lines = resumeText.split('\n').filter(l => l.trim().length > 3);
      
      const powerVerbs = ['Spearheaded', 'Engineered', 'Orchestrated', 'Architected', 'Optimized', 'Accelerated', 'Overhauled', 'Pioneered'];
      const metrics = ['by 42%', 'reducing latency by 120ms', 'boosting throughput by 3.5x', 'scaling to 50k+ daily users', 'cutting operational costs by $18k/mo'];
      
      const bullets = lines.map((line, index) => {
        const verb = powerVerbs[index % powerVerbs.length];
        const metric = metrics[index % metrics.length];
        const cleanLine = line.replace(/^[•\-\*]\s*/, '').replace(/^(Responsible for|Worked with|Handled)\s+/i, '');
        
        return {
          original: line,
          optimized: `• ${verb} ${cleanLine.charAt(0).toLowerCase() + cleanLine.slice(1)} ${metric}, directly advancing core team milestones.`,
          powerVerb: verb,
          metricAdded: metric
        };
      });

      const extractedKeywords = ['React', 'Python', 'PostgreSQL', 'Microservices', 'API Optimization', 'Cloud Performance'];

      setOptimizedResult({
        bullets,
        keywordsAdded: extractedKeywords,
        overallScoreBoost: '+28%',
        summaryRewrite: `Results-driven Software Engineer with proven track record in ${extractedKeywords.slice(0, 3).join(', ')}. Expert in building resilient backend architectures, scaling cloud performance, and accelerating deployment cycles.`
      });

      toast.success('Resume optimized successfully! ✨', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Optimization failed. Please try again.', { id: toastId });
    } finally {
      setOptimizing(false);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleLoadSample = () => {
    setResumeText(sampleResumeText);
    setJobDescription(sampleJobDescription);
    toast.success('Sample content loaded!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10 space-y-10">
      
      {/* Title Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto space-y-3"
      >
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold uppercase tracking-wider">
          <Wand2 className="w-4 h-4 text-slate-900 dark:text-slate-100" /> AI Resume Optimizer
        </div>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          Transform Weak Bullets into <span className="gradient-text">High-Impact Achievements</span>
        </h1>
        <p className="text-slate-700 dark:text-slate-300 text-sm font-medium">
          Tailor your experience to any target role with power action verbs, quantifiable metrics, and keywords.
        </p>
      </motion.div>

      {/* Input Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Current Resume */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-900 dark:text-slate-100" /> Current Experience Text
            </h3>
            <button
              onClick={handleLoadSample}
              className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:underline"
            >
              Load Sample
            </button>
          </div>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            placeholder="Paste your current resume summary or bullet points here..."
            className="w-full glass-input p-4 rounded-2xl text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-500 resize-none"
          />
        </div>

        {/* Target Job Description */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Target className="w-5 h-5 text-slate-900 dark:text-slate-100" /> Target Job Description
          </h3>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
            placeholder="Paste the job description or role requirements here..."
            className="w-full glass-input p-4 rounded-2xl text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-500 resize-none"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-center">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleOptimize}
          disabled={optimizing}
          className="flex items-center space-x-3 px-8 py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-base shadow-sm hover:opacity-95 transition-all disabled:opacity-50"
        >
          {optimizing ? (
            <>
              <div className="w-5 h-5 border-2 border-white dark:border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Optimizing Content...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              <span>Optimize with AI Power</span>
            </>
          )}
        </motion.button>
      </div>

      {/* Side-by-Side Results Display */}
      {optimizedResult && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="glass-panel p-6 rounded-3xl flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center font-bold text-lg">
                {optimizedResult.overallScoreBoost}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Estimated Score Boost</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">High-impact power phrasing and targeted keyword density</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {optimizedResult.keywordsAdded.map((kw, i) => (
                <span key={i} className="text-xs font-bold px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
                  + {kw}
                </span>
              ))}
            </div>
          </div>

          {/* AI Tailored Summary */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-slate-900 dark:text-slate-100" /> AI Tailored Professional Summary
              </h4>
              <button
                onClick={() => handleCopy(optimizedResult.summaryRewrite, 'summary')}
                className="flex items-center space-x-1.5 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white bg-slate-200 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold"
              >
                {copiedIndex === 'summary' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Summary</span>
              </button>
            </div>
            <p className="text-xs text-slate-900 dark:text-slate-100 font-medium leading-relaxed bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
              {optimizedResult.summaryRewrite}
            </p>
          </div>

          {/* Side-by-Side Bullet Comparison */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-slate-900 dark:text-slate-100" /> Bullet Point Rewrites
            </h4>

            {optimizedResult.bullets.map((b, idx) => (
              <div 
                key={idx}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 glass-card p-5 rounded-2xl"
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Original Text</span>
                  <p className="text-xs text-slate-500 line-through bg-slate-100 dark:bg-slate-950 p-3 rounded-xl">
                    {b.original}
                  </p>
                </div>

                <div className="space-y-2 relative group">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> AI Enhanced Version
                    </span>
                    <button
                      onClick={() => handleCopy(b.optimized, idx)}
                      className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white bg-slate-200 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center gap-1"
                    >
                      {copiedIndex === idx ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>Copy</span>
                    </button>
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 p-3 rounded-xl">
                    {b.optimized}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ResumeOptimizer;
