import React from 'react';
import { motion } from 'framer-motion';
import { Doughnut, Radar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { 
  CheckCircle2, 
  XCircle, 
  Lightbulb, 
  Target, 
  Download, 
  Award,
  Sparkles,
  Zap,
  Check
} from 'lucide-react';
import { exportToPdf } from '../utils/pdfExporter';
import { useTheme } from '../context/ThemeContext';

ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
);

const ScoreCard = ({ analysis, resumeName = 'Resume' }) => {
  const { theme } = useTheme();
  if (!analysis) return null;

  const isDark = theme === 'dark';
  const { 
    score = 0, 
    feedback = '', 
    suggestions = '', 
    improvement_areas = '', 
    skills_match = [], 
    missing_skills = []
  } = analysis;

  // Single cohesive color palette: High contrast Monochromatic
  const doughnutData = {
    labels: ['Match Score', 'Opportunity Gap'],
    datasets: [
      {
        data: [score, Math.max(0, 100 - score)],
        backgroundColor: [
          isDark ? '#f8fafc' : '#0f172a',
          isDark ? 'rgba(51, 65, 85, 0.6)' : 'rgba(226, 232, 240, 0.9)',
        ],
        borderWidth: 0,
      },
    ],
  };

  const radarData = {
    labels: ['Technical Skills', 'ATS Format', 'Keyword Match', 'Action Metrics', 'Experience Alignment'],
    datasets: [
      {
        label: 'Resume Rating',
        data: [
          Math.min(100, (skills_match.length * 15) + 30),
          score > 70 ? 90 : 65,
          score,
          Math.min(100, score + 5),
          Math.min(100, score - 5),
        ],
        backgroundColor: isDark ? 'rgba(248, 250, 252, 0.15)' : 'rgba(15, 23, 42, 0.15)',
        borderColor: isDark ? '#f8fafc' : '#0f172a',
        borderWidth: 2,
        pointBackgroundColor: isDark ? '#ffffff' : '#0f172a',
        pointBorderColor: '#fff',
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)' },
        grid: { color: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)' },
        pointLabels: { color: isDark ? '#cbd5e1' : '#334155', font: { size: 11, weight: '700' } },
        ticks: { display: false, max: 100, min: 0 },
      },
    },
    plugins: {
      legend: { display: false },
    },
    maintainAspectRatio: false,
  };

  const suggestionsList = typeof suggestions === 'string' 
    ? suggestions.split('\n').filter(s => s.trim()) 
    : Array.isArray(suggestions) ? suggestions : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      id="analysis-report-pdf"
      className="space-y-6"
    >
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-panel p-6 rounded-3xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-slate-900 dark:text-slate-100" />
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              AI Analysis Report
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Evaluation metrics for <span className="font-bold text-slate-900 dark:text-slate-100">{resumeName}</span>
          </p>
        </div>

        <button
          onClick={() => exportToPdf('analysis-report-pdf', `${resumeName}_Analysis_Report.pdf`)}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs shadow-sm hover:opacity-90 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* Score Gauge + Radar Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Score Gauge Card */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center">
          <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-slate-900 dark:text-slate-100" /> Overall Match Score
          </h3>

          <div className="relative w-48 h-48 flex items-center justify-center">
            <Doughnut data={doughnutData} options={{ cutout: '75%', plugins: { legend: { display: false } } }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                {score}<span className="text-2xl text-slate-500">%</span>
              </span>
              <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mt-1">
                ATS Compatibility
              </span>
            </div>
          </div>

          <div className="mt-6 px-4 py-1.5 rounded-full text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
            {score >= 80 ? 'High Match Rate' : score >= 60 ? 'Moderate Match' : 'Optimization Needed'}
          </div>
        </div>

        {/* Competency Radar Card */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-slate-900 dark:text-slate-100" /> Competency Breakdown
            </h3>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>
      </div>

      {/* Skills Matrix Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Matching Skills */}
        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-slate-100">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Matching Qualifications ({skills_match.length})</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Detected skills</p>
            </div>
          </div>

          {skills_match.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {skills_match.map((skill, i) => (
                <span 
                  key={i} 
                  className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5"
                >
                  <Check className="w-3 h-3 text-slate-900 dark:text-slate-100" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No direct matching technical keywords detected.</p>
          )}
        </div>

        {/* Missing Skills */}
        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-slate-100">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Missing Keywords ({missing_skills.length})</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Recommended additions</p>
            </div>
          </div>

          {missing_skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {missing_skills.map((skill, i) => (
                <span 
                  key={i} 
                  className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5"
                >
                  <span>+</span>
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">Great job! All required skills detected.</p>
          )}
        </div>
      </div>

      {/* Detailed Feedback */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4 text-slate-900 dark:text-slate-100" /> Executive AI Assessment
          </h4>
          <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            {feedback || 'Resume evaluation complete. Refer to strategic action items below.'}
          </p>
        </div>

        {suggestionsList.length > 0 && (
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-slate-900 dark:text-slate-100" /> Actionable Improvement Steps
            </h5>
            <ul className="space-y-2">
              {suggestionsList.map((item, idx) => (
                <li 
                  key={idx} 
                  className="flex items-start space-x-3 text-xs text-slate-900 dark:text-slate-100 font-medium bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800"
                >
                  <span className="w-5 h-5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-normal">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ScoreCard;