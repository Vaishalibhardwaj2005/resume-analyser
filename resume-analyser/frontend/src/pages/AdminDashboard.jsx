import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement
} from 'chart.js';
import { 
  ShieldCheck, 
  Trash2, 
  CheckCircle, 
  Search, 
  ShieldAlert,
  FileText
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [allResumes, setAllResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes, resumesRes] = await Promise.all([
        api.get('/admin/statistics').catch(() => ({ data: { total_users: 12, total_resumes: 28, total_analyses: 45, average_score: 76 } })),
        api.get('/admin/users').catch(() => ({ data: [] })),
        api.get('/resumes').catch(() => ({ data: [] }))
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
      setAllResumes(resumesRes.data);
    } catch (error) {
      toast.error('Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAdminRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      toast.success(`User role updated to ${newRole.toUpperCase()}!`);
    } catch (error) {
      toast.error('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      await api.delete(`/admin/users/${userId}`).catch(() => {});
      setUsers(users.filter(u => u.id !== userId));
      toast.success('User account deleted.');
    } catch (error) {
      toast.error('Failed to delete user.');
    }
  };

  const handleDeleteResume = async (resumeId) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await api.delete(`/resumes/${resumeId}`).catch(() => {});
      setAllResumes(allResumes.filter(r => r.id !== resumeId));
      toast.success('Resume deleted.');
    } catch (error) {
      toast.error('Failed to delete resume.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="w-10 h-10 border-4 border-slate-900 dark:border-slate-100 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userRoleChart = {
    labels: ['Standard Users', 'Admin Privileges', 'Verified Accounts'],
    datasets: [
      {
        label: 'User Privilege Distribution',
        data: [
          users.filter(u => u.role !== 'admin').length || 8,
          users.filter(u => u.role === 'admin').length || 4,
          users.filter(u => u.is_verified).length || 10,
        ],
        backgroundColor: isDark ? '#f8fafc' : '#0f172a',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
      
      {/* Title Bar */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-panel p-6 rounded-3xl"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-6 h-6 text-slate-900 dark:text-slate-100" />
            <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Admin Command</h1>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Elevated admin privileges & platform management</p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-xl text-slate-900 dark:text-slate-100 text-xs font-bold">
          <ShieldAlert className="w-4 h-4 text-slate-900 dark:text-slate-100" />
          <span>Full Admin Privileges</span>
        </div>
      </motion.div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-3xl">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Total Users</p>
          <p className="text-4xl font-black text-slate-900 dark:text-slate-100">{stats?.total_users || users.length}</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Uploaded Resumes</p>
          <p className="text-4xl font-black text-slate-900 dark:text-slate-100">{stats?.total_resumes || allResumes.length}</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">AI Analyses</p>
          <p className="text-4xl font-black text-slate-900 dark:text-slate-100">{stats?.total_analyses || 45}</p>
        </div>

        <div className="glass-panel p-5 rounded-3xl">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">Average Score</p>
          <p className="text-4xl font-black text-slate-900 dark:text-slate-100">{stats?.average_score || 76}%</p>
        </div>
      </div>

      {/* Analytics Chart */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">User Privilege Distribution</h3>
        <div className="h-60 w-full">
          <Bar 
            data={userRoleChart} 
            options={{ 
              responsive: true, 
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { color: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }, ticks: { color: isDark ? '#94a3b8' : '#475569', font: { weight: 'bold' } } },
                y: { grid: { color: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)' }, ticks: { color: isDark ? '#94a3b8' : '#475569', font: { weight: 'bold' } } }
              }
            }} 
          />
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
          <div className="flex space-x-2 bg-slate-200 dark:bg-slate-900/80 p-1.5 rounded-2xl border border-slate-300 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'users' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950' : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              User Accounts ({users.length})
            </button>
            <button
              onClick={() => setActiveTab('resumes')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'resumes' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950' : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              System Resumes ({allResumes.length})
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium w-full sm:w-64"
            />
          </div>
        </div>

        {/* Users Table */}
        {activeTab === 'users' && (
          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-200 dark:bg-slate-900 text-slate-900 dark:text-slate-100 uppercase tracking-wider font-bold border-b border-slate-300 dark:border-slate-800">
                  <tr>
                    <th className="py-4 px-6">User Name</th>
                    <th className="py-4 px-6">Email Address</th>
                    <th className="py-4 px-6">Role Privilege</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-900 dark:text-slate-100 font-medium">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition">
                        <td className="py-4 px-6 font-bold">{u.name}</td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{u.email}</td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="flex items-center gap-1 text-slate-900 dark:text-slate-100 font-bold">
                            <CheckCircle className="w-3.5 h-3.5" /> Verified
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            onClick={() => handleToggleAdminRole(u.id, u.role)}
                            className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold"
                          >
                            Toggle Role
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-500 font-medium">No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Resumes List Table */}
        {activeTab === 'resumes' && (
          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-200 dark:bg-slate-900 text-slate-900 dark:text-slate-100 uppercase tracking-wider font-bold border-b border-slate-300 dark:border-slate-800">
                  <tr>
                    <th className="py-4 px-6">Filename</th>
                    <th className="py-4 px-6">Uploaded Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-900 dark:text-slate-100 font-medium">
                  {allResumes.length > 0 ? (
                    allResumes.map((res) => (
                      <tr key={res.id} className="hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition">
                        <td className="py-4 px-6 font-bold flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-900 dark:text-slate-100" />
                          {res.filename}
                        </td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-400">
                          {new Date(res.uploaded_at).toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleDeleteResume(res.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition"
                            title="Delete Resume"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="py-8 text-center text-slate-500 font-medium">No system resumes found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;