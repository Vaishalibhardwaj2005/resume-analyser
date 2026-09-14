import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Sparkles, 
  BarChart3, 
  Wand2, 
  ShieldCheck, 
  LogOut, 
  Sun,
  Moon,
  Zap
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const navItems = [
    { label: 'DASHBOARD', path: '/dashboard', icon: BarChart3 },
    { label: 'ANALYZER', path: '/analyze', icon: Zap },
    { label: 'OPTIMIZER', path: '/optimize', icon: Wand2 },
    { label: 'CREATOR', path: '/builder', icon: Sparkles },
  ];

  return (
    <nav className="glass-panel sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Brand Logo - Minimal Neutral */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center font-black text-base shadow-sm group-hover:scale-105 transition-transform duration-200">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                Resume<span className="gradient-text">OS</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                  PRO
                </span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase">
                AI Career Intelligence
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          {user && (
            <div className="hidden md:flex items-center space-x-1 bg-slate-200/60 dark:bg-slate-900/90 p-1.5 rounded-2xl border border-slate-300/60 dark:border-slate-800">
              {navItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider transition-all duration-200 ${
                      active
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold tracking-wider transition-all duration-200 ${
                    isActive('/admin')
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  ADMIN
                </Link>
              )}
            </div>
          )}

          {/* Right Actions: Theme Toggle + Profile / Auth */}
          <div className="flex items-center space-x-3">
            
            {/* Theme Toggle Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-200/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 transition-all shadow-xs flex items-center gap-1.5 text-xs font-bold"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">LIGHT</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-800" />
                  <span className="hidden sm:inline">DARK</span>
                </>
              )}
            </motion.button>

            {user ? (
              <div className="flex items-center space-x-3 pl-3 border-l border-slate-300 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs flex items-center justify-center">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden lg:flex flex-col">
                    <span className="text-xs font-bold leading-tight text-slate-900 dark:text-slate-100">
                      {user.name}
                    </span>
                    <span className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {user.role}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-all"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-xs font-bold px-3 py-2 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                >
                  SIGN IN
                </Link>
                <Link
                  to="/register"
                  className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all"
                >
                  GET STARTED
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;