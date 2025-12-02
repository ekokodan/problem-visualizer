import React, { useState } from 'react';
import { openSelectKey } from '../services/geminiService';
import { Icons } from '../constants';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [loading, setLoading] = useState(false);

  const handleSelectKey = async () => {
    setLoading(true);
    try {
      await openSelectKey();
      // Assume success if no error, parent checks status
      onKeySelected();
    } catch (error) {
      console.error("Key selection failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-700 text-center">
        <div className="bg-indigo-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icons.Sparkles />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">Welcome to Problem Viz Pro</h2>
        <p className="text-slate-400 mb-8">
          To generate high-quality conceptual visualizations using Gemini 3 Pro, you need to select a paid API key from a Google Cloud Project.
        </p>
        
        <button
          onClick={handleSelectKey}
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center gap-2"
        >
          {loading ? 'Opening...' : 'Select API Key'}
        </button>
        
        <div className="mt-6 text-sm text-slate-500">
           Learn more about <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-indigo-300 underline">Gemini API billing</a>.
        </div>
      </div>
    </div>
  );
};

export default ApiKeySelector;
