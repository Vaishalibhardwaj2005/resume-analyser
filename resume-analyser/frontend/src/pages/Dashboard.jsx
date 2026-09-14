import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import Upload from '../components/Upload';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { 
  FileText, 
  Sparkles, 
  Wand2, 
  BarChart3, 
  ArrowRight, 
  Zap, 
  Clock, 
  Trash2
} from 'lucide-react';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await api.get('/resumes');
      setResumes(response.data);
    } catch (error) {
      toast.error('Failed to fetch resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = (resume) => {
    setResumes([resume, ...resumes]);
    navigate(`/analyze/${resume.id}`);
  };

  const handleDeleteResume = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this resume?')) return;
    try {
      await api.delete(`/resumes/${id}`);
      setResumes(resumes.filter(r => r.id !== id));
      toast.success('Resume deleted.');
    } catch (error) {
      toast.error('Failed to delete resume.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 relative z-10">
      
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto space-y-3"
      >
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <Sparkles className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" /> RESUME OS // INTELLIGENCE PLATFORM
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-slate-100 uppercase leading-none">
          ELEVATE YOUR <span className="gradient-text">CAREER IMPACT</span>
        </h1>
        
        <p className="text-slate-700 dark:text-slate-300 text-sm sm:text-base max-w-lg mx-auto font-medium">
          Evaluate ATS match probability, inject high-impact action verbs, and build optimized resumes.
        </p>
      </motion.div>

      {/* Feature Quick Launcher Banner - Two Neutral Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <Link
          to="/analyze"
          className="glass-card p-6 rounded-3xl flex items-center space-x-4 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-xs">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">TOOL 01</span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex items-center gap-1">
              AI Resume Analyzer <ArrowRight className="w-4 h-4 text-slate-900 dark:text-slate-100" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Match resume against target role</p>
          </div>
        </Link>

        <Link
          to="/optimize"
          className="glass-card p-6 rounded-3xl flex items-center space-x-4 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-xs">
            <Wand2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">TOOL 02</span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex items-center gap-1">
              Resume Optimizer <ArrowRight className="w-4 h-4 text-slate-900 dark:text-slate-100" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Power verbs & metric insertions</p>
          </div>
        </Link>

        <Link
          to="/builder"
          className="glass-card p-6 rounded-3xl flex items-center space-x-4 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-xs">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">TOOL 03</span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors flex items-center gap-1">
              Resume Creator <ArrowRight className="w-4 h-4 text-slate-900 dark:text-slate-100" />
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Real-time mistake inspector</p>
          </div>
        </Link>
      </div>

      {/* Main Grid: Upload Area + Resumes List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Upload Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-900 dark:text-slate-100" /> Upload Resume
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">EXTRACTOR</span>
            </div>
            <Upload onUploadSuccess={handleUploadSuccess} />
          </div>
        </div>

        {/* Resumes Library Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-slate-900 dark:text-slate-100" /> Resume Library ({resumes.length})
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">SELECT TO EVALUATE</span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-600 dark:text-slate-400 text-xs font-bold">LOADING LIBRARY...</div>
            ) : resumes.length > 0 ? (
              <div className="space-y-3">
                {resumes.map((r) => (
                  <motion.div
                    key={r.id}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => navigate(`/analyze/${r.id}`)}
                    className="glass-card p-4 rounded-2xl flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-slate-100">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">{r.filename}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          Uploaded {new Date(r.uploaded_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950">
                        ANALYZE →
                      </span>
                      <button
                        onClick={(e) => handleDeleteResume(r.id, e)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center space-y-3">
                <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">No resumes uploaded yet. Drag & drop a file to start!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;