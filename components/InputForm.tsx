import React, { useState, useCallback, useRef } from 'react';
import { Icons } from '../constants';

interface InputFormProps {
  onSubmit: (text: string, file: File | null) => void;
  isProcessing: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isProcessing }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !file) return;
    onSubmit(text, file);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto space-y-4">
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-4 sm:p-6 shadow-xl transition-all duration-300 hover:border-slate-600">
        
        {/* Text Input */}
        <div className="mb-4">
          <label htmlFor="problem-text" className="block text-sm font-medium text-slate-300 mb-2">
            Problem Description
          </label>
          <textarea
            id="problem-text"
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all"
            rows={4}
            placeholder="E.g., A triangle ABC has sides 5, 12, and 13. Prove it is a right-angled triangle..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isProcessing}
          />
        </div>

        {/* File Upload Area */}
        <div className="mb-6">
           <label className="block text-sm font-medium text-slate-300 mb-2">
            Reference Image (Optional)
          </label>
          
          {!preview ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-700/30 transition-colors ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <Icons.Upload />
              <p className="mt-2 text-sm text-slate-400">Click to upload a diagram or photo of the problem</p>
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
            </div>
          ) : (
            <div className="relative inline-block group">
              <img 
                src={preview} 
                alt="Preview" 
                className="h-32 w-auto rounded-lg border border-slate-600 shadow-sm" 
              />
              <button
                type="button"
                onClick={clearFile}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition-transform hover:scale-110"
                disabled={isProcessing}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end pt-2 border-t border-slate-700/50">
          <button
            type="submit"
            disabled={isProcessing || (!text && !file)}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white transition-all
              ${isProcessing || (!text && !file)
                ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:shadow-lg hover:shadow-indigo-500/25 active:scale-95'}
            `}
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Thinking...</span>
              </>
            ) : (
              <>
                <Icons.Sparkles />
                <span>Visualize Problem</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

export default InputForm;
