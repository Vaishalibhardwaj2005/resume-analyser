import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Upload from '../components/Upload';
import ScoreCard from '../components/ScoreCard';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  FileText, 
  Sparkles, 
  Zap, 
  Target, 
  UploadCloud, 
  ArrowLeft, 
  RefreshCw
} from 'lucide-react';

const Analyze = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);

  useEffect(() => {
    if (resumeId) {
      fetchResume();
    } else {
      setLoading(false);
    }
  }, [resumeId]);

  const fetchResume = async () => {
    try {
      const response = await api.get('/resumes');
      const found = response.data.find(r => r.id === resumeId);
      if (found) {
        setResume(found);
      } else {
        toast.error('Resume not found');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error('Failed to fetch resume');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (uploadedResume) => {
    setResume(uploadedResume);
    navigate(`/analyze/${uploadedResume.id}`);
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please paste a job description.');
      return;
    }

    if (!resume || !resume.id) {
      toast.error('Please upload or select a resume first.');
      return;
    }

    setAnalyzing(true);
    const toastId = toast.loading('AI is evaluating ATS match & keyword density...');

    try {
      const response = await api.post(`/resumes/${resumeId}/analyze`, {
        job_description: jobDescription,
      });
      
      setAnalysisResult(response.data);
      toast.success('AI Analysis Complete! 🚀', { id: toastId });
    } catch (error) {
      console.error('Analysis error:', error);
      const message = error.response?.data?.detail || 'Analysis failed. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleNewResume = () => {
    setResume(null);
    setAnalysisResult(null);
    setJobDescription('');
    navigate('/analyze');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-slate-900 dark:border-slate-100 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
      
      {/* Title Bar */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center space-x-1 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white mb-2 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            AI Resume <span className="gradient-text">Match Intelligence</span> <Sparkles className="w-6 h-6 text-slate-900 dark:text-slate-100" />
          </h1>
        </div>
      </motion.div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Selected Resume */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl sticky top-24 space-y-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-900 dark:text-slate-100" />
              {resume ? 'Selected Resume File' : 'Upload Resume File'}
            </h2>
            
            {resume ? (
              <div className="space-y-4">
                <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{resume.filename}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
                      Uploaded
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                    Uploaded: {new Date(resume.uploaded_at).toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-800 dark:text-slate-300 line-clamp-3 bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 mt-2 font-mono">
                    {resume.text_content}
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={handleNewResume}
                    className="flex-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs py-2.5 rounded-xl transition font-bold flex items-center justify-center gap-1 border border-slate-300 dark:border-slate-700"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Upload Different</span>
                  </button>
                  <button
                    onClick={handleAnalyze}
                    disabled={analyzing}
                    className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs py-2.5 rounded-xl transition font-bold flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Zap className="w-4 h-4" />
                    <span>{analyzing ? 'Evaluating...' : 'Run Analysis'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <Upload onUploadSuccess={handleUploadSuccess} />
            )}
          </div>
        </div>

        {/* Right Column: Job Description & Analysis Results */}
        <div className="lg:col-span-7 space-y-6">
          {resume ? (
            <div className="space-y-6">
              {/* Job Description Panel */}
              <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Target className="w-5 h-5 text-slate-900 dark:text-slate-100" /> Target Job Description
                </h3>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job requirements or description here..."
                  rows={6}
                  className="w-full glass-input p-4 rounded-2xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-500 font-medium resize-none"
                  disabled={analyzing}
                />
                
                <div className="flex justify-end">
                  <button
                    onClick={handleAnalyze}
                    disabled={analyzing || !jobDescription.trim()}
                    className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${
                      analyzing || !jobDescription.trim()
                        ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
                        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:scale-[1.02] shadow-sm'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    <span>{analyzing ? 'Evaluating Match...' : 'Calculate ATS Match'}</span>
                  </button>
                </div>
              </div>

              {/* Analysis Results Display */}
              {analysisResult && (
                <ScoreCard analysis={analysisResult} resumeName={resume.filename} />
              )}
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
              <UploadCloud className="w-16 h-16 text-slate-400 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No Resume File Selected</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-sm mx-auto">
                Upload or select a resume file from your library on the left panel to begin AI evaluation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analyze;