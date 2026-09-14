import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ThreeBackground from './components/ThreeBackground';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Analyze from './pages/Analyze';
import ResumeDetail from './pages/ResumeDetail';
import ResumeOptimizer from './pages/ResumeOptimizer';
import ResumeBuilder from './pages/ResumeBuilder';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  
  return user && user.role === 'admin' ? children : <Navigate to="/dashboard" />;
};

function MainLayout() {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen relative overflow-x-hidden selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      
      {/* 3D WebGL Background Canvas */}
      <ThreeBackground />

      {/* Navigation Header */}
      <Navbar />

      {/* Main Content Router */}
      <main className="relative z-10 pb-16">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<div className="container mx-auto px-4 py-8 text-center">Verifying email...</div>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          <Route path="/analyze/:resumeId?" element={
            <PrivateRoute>
              <Analyze />
            </PrivateRoute>
          } />
          <Route path="/resume/:resumeId" element={
            <PrivateRoute>
              <ResumeDetail />
            </PrivateRoute>
          } />
          <Route path="/optimize" element={
            <PrivateRoute>
              <ResumeOptimizer />
            </PrivateRoute>
          } />
          <Route path="/builder" element={
            <PrivateRoute>
              <ResumeBuilder />
            </PrivateRoute>
          } />
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
        </Routes>
      </main>

      {/* Styled Toast Notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          duration: 4000,
          style: {
            background: theme === 'dark' ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            color: theme === 'dark' ? '#f8fafc' : '#0f172a',
            backdropFilter: 'blur(12px)',
            border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(15, 23, 42, 0.1)',
            borderRadius: '16px',
            fontSize: '13px',
            fontWeight: '600',
            padding: '12px 18px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
          },
          success: {
            iconTheme: {
              primary: '#6366f1',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <MainLayout />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;