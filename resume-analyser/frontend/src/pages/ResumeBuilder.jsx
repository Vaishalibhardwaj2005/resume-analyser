import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  Sparkles, 
  AlertTriangle, 
  Download, 
  Wand2, 
  User, 
  Briefcase, 
  Code, 
  FileText,
  Plus,
  Trash2,
  Eye,
  Zap
} from 'lucide-react';
import { exportToPdf } from '../utils/pdfExporter';

const ResumeBuilder = () => {
  const [activeTab, setActiveTab] = useState('personal');

  const [personal, setPersonal] = useState({
    name: 'Alex Johnson',
    title: 'Senior Software Engineer',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexjohnson',
  });

  const [summary, setSummary] = useState(
    'Results-driven Software Engineer with 5+ years of experience architecting cloud-native backends and responsive frontend applications. Proven track record scaling microservices and optimizing API response times.'
  );

  const [experiences, setExperiences] = useState([
    {
      id: '1',
      company: 'TechCorp Solutions',
      role: 'Lead Full-Stack Developer',
      dates: '2022 - Present',
      bullets: 'Architected distributed backend services processing 100k+ daily requests.\nSpearheaded migration to React 18, improving page load speed by 35%.'
    },
    {
      id: '2',
      company: 'DataFlow Innovations',
      role: 'Software Engineer',
      dates: '2020 - 2022',
      bullets: 'Optimized SQL queries reducing database response latency by 200ms.\nCollaborated with cross-functional teams to deliver 12 major feature releases.'
    }
  ]);

  const [skills, setSkills] = useState('JavaScript, React, Node.js, Python, PostgreSQL, AWS, Docker, REST APIs, TailwindCSS');

  const [mistakes, setMistakes] = useState([]);

  useEffect(() => {
    runRealtimeAIAudit();
  }, [personal, summary, experiences, skills]);

  const runRealtimeAIAudit = () => {
    const detected = [];

    if (!personal.email || !personal.email.includes('@')) {
      detected.push({
        id: 'email-err',
        message: 'Invalid or missing professional email address.'
      });
    }

    if (!personal.phone || personal.phone.length < 7) {
      detected.push({
        id: 'phone-err',
        message: 'Add a contact phone number so recruiters can reach you easily.'
      });
    }

    if (!summary || summary.split(' ').length < 15) {
      detected.push({
        id: 'summary-short',
        message: 'Professional summary is too short. Aim for 25-40 words detailing impact.'
      });
    }

    experiences.forEach((exp, idx) => {
      const lower = exp.bullets.toLowerCase();
      if (lower.includes('responsible for') || lower.includes('worked with') || lower.includes('handled')) {
        detected.push({
          id: `exp-verb-${idx}`,
          message: `Work Experience #${idx + 1} contains passive verbs like "responsible for". Use power verbs (Spearheaded, Engineered).`
        });
      }
      const hasNumber = /\d+/.test(exp.bullets);
      if (!hasNumber) {
        detected.push({
          id: `exp-num-${idx}`,
          message: `Work Experience #${idx + 1} lacks quantifiable metrics (% or numbers). Add measurable achievements.`
        });
      }
    });

    setMistakes(detected);
  };

  const handleAutoFixSummary = () => {
    setSummary(
      `Innovative ${personal.title || 'Professional'} with extensive expertise driving high-impact technical solutions. Demonstrated success scaling system architectures by 40% and delivering robust client applications.`
    );
    toast.success('Summary auto-enhanced with AI power verbs!');
  };

  const handleAutoFixBullets = (id) => {
    setExperiences(experiences.map(exp => {
      if (exp.id === id) {
        return {
          ...exp,
          bullets: 'Engineered high-performance cloud microservices scaling to 150k+ daily users.\nOverhauled core database schemas reducing query latency by 45%.'
        };
      }
      return exp;
    }));
    toast.success('Experience bullet points auto-fix applied!');
  };

  const addExperience = () => {
    setExperiences([
      ...experiences,
      { id: Date.now().toString(), company: 'New Company', role: 'Role Title', dates: '2023 - Present', bullets: '• Spearheaded key technical initiatives...' }
    ]);
  };

  const removeExperience = (id) => {
    setExperiences(experiences.filter(e => e.id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 space-y-8">
      
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            AI Resume <span className="gradient-text">Creator</span> <Sparkles className="w-6 h-6 text-slate-900 dark:text-slate-100" />
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Build ATS-compliant resumes with real-time AI mistake detection & instant auto-fixes.
          </p>
        </div>

        <button
          onClick={() => exportToPdf('live-resume-document', `${personal.name.replace(/\s+/g, '_')}_Resume.pdf`)}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs shadow-sm hover:opacity-90 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download PDF Resume</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form Builder */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Real-Time Inspector */}
          <div className="glass-panel p-4 rounded-2xl flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                  Real-Time AI Inspector
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
                  {mistakes.length === 0 ? '100% Quality' : `${mistakes.length} Suggestions`}
                </span>
              </div>

              {mistakes.length > 0 ? (
                <div className="space-y-1.5 mt-2">
                  {mistakes.map(m => (
                    <div key={m.id} className="text-xs text-slate-800 dark:text-slate-200 font-medium flex items-center justify-between bg-slate-100 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300 shrink-0" />
                        {m.message}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  No issues detected! Your resume content complies with top ATS guidelines.
                </p>
              )}
            </div>
          </div>

          {/* Form Tabs */}
          <div className="flex space-x-2 bg-slate-200 dark:bg-slate-900/80 p-1.5 rounded-2xl border border-slate-300 dark:border-slate-800">
            {[
              { id: 'personal', label: 'Personal', icon: User },
              { id: 'summary', label: 'Summary', icon: FileText },
              { id: 'experience', label: 'Experience', icon: Briefcase },
              { id: 'skills', label: 'Skills', icon: Code },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xs font-bold tracking-wider transition-all ${
                    activeTab === tab.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form Sections */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            {activeTab === 'personal' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">Full Name</label>
                  <input
                    type="text"
                    value={personal.name}
                    onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">Professional Title</label>
                  <input
                    type="text"
                    value={personal.title}
                    onChange={(e) => setPersonal({ ...personal, title: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">Email</label>
                  <input
                    type="email"
                    value={personal.email}
                    onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">Phone Number</label>
                  <input
                    type="text"
                    value={personal.phone}
                    onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">Location</label>
                  <input
                    type="text"
                    value={personal.location}
                    onChange={(e) => setPersonal({ ...personal, location: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">LinkedIn Profile</label>
                  <input
                    type="text"
                    value={personal.linkedin}
                    onChange={(e) => setPersonal({ ...personal, linkedin: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 block">Executive Summary</label>
                  <button
                    onClick={handleAutoFixSummary}
                    className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:underline flex items-center gap-1 bg-slate-200 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <Wand2 className="w-3.5 h-3.5" /> AI Auto-Enhance
                  </button>
                </div>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={5}
                  className="w-full glass-input p-3.5 rounded-xl text-xs font-medium resize-none"
                />
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">Work History</span>
                  <button
                    onClick={addExperience}
                    className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1 bg-slate-200 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Position
                  </button>
                </div>

                {experiences.map((exp, idx) => (
                  <div key={exp.id} className="glass-card p-4 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Position #{idx + 1}</span>
                      <button 
                        onClick={() => removeExperience(exp.id)}
                        className="text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].company = e.target.value;
                          setExperiences(updated);
                        }}
                        className="glass-input p-2.5 rounded-xl text-xs font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Role"
                        value={exp.role}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].role = e.target.value;
                          setExperiences(updated);
                        }}
                        className="glass-input p-2.5 rounded-xl text-xs font-medium"
                      />
                      <input
                        type="text"
                        placeholder="Dates"
                        value={exp.dates}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].dates = e.target.value;
                          setExperiences(updated);
                        }}
                        className="glass-input p-2.5 rounded-xl text-xs font-medium"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Bullet Points & Impact</label>
                        <button
                          onClick={() => handleAutoFixBullets(exp.id)}
                          className="text-[11px] font-bold text-slate-900 dark:text-slate-100 hover:underline flex items-center gap-1"
                        >
                          <Wand2 className="w-3 h-3" /> AI Auto-Fix
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={exp.bullets}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].bullets = e.target.value;
                          setExperiences(updated);
                        }}
                        className="w-full glass-input p-2.5 rounded-xl text-xs font-medium resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1 block">Key Technical Skills (Comma Separated)</label>
                  <textarea
                    rows={4}
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-xs font-medium resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Formatted Resume Preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-slate-900 dark:text-slate-100" /> Live Resume Preview
              </span>
              <span className="text-slate-900 dark:text-slate-100">Format: A4</span>
            </div>

            <div 
              id="live-resume-document" 
              className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl space-y-5 text-xs font-sans min-h-[580px] border border-slate-200"
            >
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{personal.name || 'Your Name'}</h2>
                <p className="text-sm font-semibold text-slate-700 mb-2">{personal.title || 'Professional Title'}</p>
                
                <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 font-medium">
                  {personal.email && <span>{personal.email}</span>}
                  {personal.phone && <span>• {personal.phone}</span>}
                  {personal.location && <span>• {personal.location}</span>}
                </div>
              </div>

              {summary && (
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1 mb-1.5">
                    Professional Summary
                  </h3>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-medium">{summary}</p>
                </div>
              )}

              {experiences.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
                    Work Experience
                  </h3>
                  <div className="space-y-3">
                    {experiences.map(exp => (
                      <div key={exp.id} className="space-y-1">
                        <div className="flex justify-between font-bold text-[11px] text-slate-800">
                          <span>{exp.role} — <span className="font-medium text-slate-600">{exp.company}</span></span>
                          <span className="text-slate-500 font-medium">{exp.dates}</span>
                        </div>
                        <p className="text-[10.5px] text-slate-700 whitespace-pre-line leading-relaxed pl-2 border-l-2 border-slate-300 font-medium">
                          {exp.bullets}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {skills && (
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1 mb-2">
                    Skills & Competencies
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.split(',').map((s, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] font-bold border border-slate-300">
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
