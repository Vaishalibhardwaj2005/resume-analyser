import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';

const EmployerView = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">📊 Your Resumes</h3>
        
        {resumes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No resumes uploaded yet. Upload your first resume!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumes.map((resume) => (
              <motion.div
                key={resume.id}
                whileHover={{ scale: 1.02 }}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
              >
                <h4 className="font-semibold text-gray-800">{resume.filename}</h4>
                <p className="text-sm text-gray-500">
                  Uploaded: {new Date(resume.uploaded_at).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-600 mt-2 truncate">
                  {resume.text_content}
                </p>
                <button
                  onClick={() => window.location.href = `/resume/${resume.id}`}
                  className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View Details →
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default EmployerView;