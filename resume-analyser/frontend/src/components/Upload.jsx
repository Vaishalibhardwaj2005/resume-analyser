import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { UploadCloud, FileCheck2, FileText, Sparkles } from 'lucide-react';

const Upload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [dragFile, setDragFile] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    setDragFile(file);
    const formData = new FormData();
    formData.append('file', file);
    
    setUploading(true);
    const toastId = toast.loading(`Uploading & extracting ${file.name}...`);

    try {
      const response = await api.post('/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success('Resume extracted successfully! 🚀', { id: toastId });
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }
    } catch (error) {
      console.error('Upload error:', error);
      const message = error.response?.data?.detail || 'Upload failed. Please try again.';
      toast.error(message, { id: toastId });
    } finally {
      setUploading(false);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'image/*': ['.png', '.jpg', '.jpeg', '.bmp'],
    },
    maxFiles: 1,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center cursor-pointer transition-all duration-200 ${
          isDragActive 
            ? 'border-slate-900 dark:border-slate-100 bg-slate-200/50 dark:bg-slate-800/50 scale-[1.01]' 
            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-900 dark:hover:border-slate-100 hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
        } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <input {...getInputProps()} />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-200/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-slate-100 shadow-sm">
            {uploading ? (
              <div className="w-7 h-7 border-2 border-slate-900 dark:border-slate-100 border-t-transparent rounded-full animate-spin" />
            ) : isDragActive ? (
              <FileCheck2 className="w-7 h-7 text-slate-900 dark:text-slate-100 animate-bounce" />
            ) : (
              <UploadCloud className="w-7 h-7 text-slate-900 dark:text-slate-100" />
            )}
          </div>

          <div className="space-y-1 max-w-sm">
            <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center justify-center gap-1.5">
              {uploading ? (
                'Parsing Resume Text...'
              ) : isDragActive ? (
                <span>Release to upload resume</span>
              ) : (
                <>
                  Drag & drop your resume file <Sparkles className="w-4 h-4 text-slate-600 dark:text-slate-400 inline" />
                </>
              )}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {uploading
                ? 'Extracting qualifications and sections...'
                : 'or click anywhere to browse from computer'}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {['PDF', 'DOCX', 'TXT', 'PNG / JPG'].map((ext) => (
              <span 
                key={ext} 
                className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-xs"
              >
                {ext}
              </span>
            ))}
          </div>

          {dragFile && !uploading && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-3 flex items-center space-x-2 text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-3.5 py-1.5 rounded-full"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Ready: {dragFile.name}</span>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Upload;