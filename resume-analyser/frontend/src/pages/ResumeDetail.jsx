import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import ScoreCard from '../components/ScoreCard';
import { FileText, Zap, Trash2, ArrowLeft, Clock, History } from 'lucide-react';

const ResumeDetail = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  useEffect(() => {
    fetchResumeDetails();
  }, [resumeId]);

  const fetchResumeDetails = async () => {
    try {
      const [resumeRes, analysesRes] = await Promise.all([
        api.get('/resumes'),
        api.get(`/resumes/${resumeId}/analysis`),
      ]);
      
      const foundResume = resumeRes.data.find(r => r.id === resumeId);
      setResume(foundResume);
      setAnalyses(analysesRes.data);
      
      if (analysesRes.data.length > 0) {
        setSelectedAnalysis(analysesRes.data[0]);
      }
    } catch (error) {
      toast.error('Failed to fetch resume details');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const deleteResume = async () => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    
    try {
      await api.delete(`/resumes/${resumeId}`);
      toast.success('Resume deleted successfully');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to delete resume');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-12 h-12 border-4 border-slate-900 dark:border-slate-100 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-400 font-bold">
        <p>Resume record not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
      
      {/* Title Bar */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-panel p-6 rounded-3xl"
      >
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center space-x-1 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white mb-2 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-slate-900 dark:text-slate-100" />
            {resume.filename}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1 mt-1">
            <Clock className="w-3.5 h-3.5" />
            Uploaded {new Date(resume.uploaded_at).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate(`/analyze/${resumeId}`)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs shadow-sm hover:opacity-90 transition-all"
          >
            <Zap className="w-4 h-4" />
            <span>New Analysis</span>
          </button>

          <button
            onClick={deleteResume}
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition"
            title="Delete Resume"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {analyses.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
          <History className="w-16 h-16 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No Previous Analyses</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-sm mx-auto">
            You haven't run any ATS job evaluations on this resume yet.
          </p>
          <button
            onClick={() => navigate(`/analyze/${resumeId}`)}
            className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs"
          >
            Run First Analysis
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Analysis History Select Bar */}
          <div className="glass-panel p-5 rounded-3xl space-y-3">
            <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-slate-900 dark:text-slate-100" /> Historical Analysis Runs
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {analyses.map((analysis, index) => (
                <button
                  key={analysis.id}
                  onClick={() => setSelectedAnalysis(analysis)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedAnalysis?.id === analysis.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  Run #{index + 1} — {new Date(analysis.created_at).toLocaleDateString()}
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-[10px]">
                    {analysis.score}% Match
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Analysis Render */}
          {selectedAnalysis && (
            <ScoreCard analysis={selectedAnalysis} resumeName={resume.filename} />
          )}
        </div>
      )}
    </div>
  );
};

export default ResumeDetail;