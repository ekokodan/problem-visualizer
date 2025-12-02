import React, { useState, useEffect } from 'react';
import { AnalysisResult, VisualizationState } from '../types';
import { Icons } from '../constants';

interface ResultDisplayProps {
  state: VisualizationState;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ state, onReset }) => {
  const [loadingMsg, setLoadingMsg] = useState("Initializing...");

  // Cycle through engaging status messages based on the current state
  useEffect(() => {
    if (state.status !== 'analyzing' && state.status !== 'generating') return;

    const analysisMsgs = [
      "Parsing problem context...",
      "Identifying core concepts...",
      "Extracting geometric relationships...",
      "Consulting knowledge base...",
      "Structuring visual prompt..."
    ];

    const genMsgs = [
      "Initializing render engine...",
      "Constructing scene geometry...",
      "Applying educational stylization...",
      "Enhancing clarity...",
      "Finalizing visualization..."
    ];

    const messages = state.status === 'analyzing' ? analysisMsgs : genMsgs;
    let index = 0;
    setLoadingMsg(messages[0]);

    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setLoadingMsg(messages[index]);
    }, 1800);

    return () => clearInterval(interval);
  }, [state.status]);

  if (state.status === 'idle') return null;

  return (
    <div className="w-full max-w-6xl mx-auto mt-8 animate-fade-in pb-12">
      
      {/* Error State */}
      {state.status === 'error' && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 text-center backdrop-blur-sm">
          <p className="text-red-400 font-medium mb-2">Something went wrong</p>
          <p className="text-red-300 text-sm mb-4">{state.error}</p>
          <button onClick={onReset} className="text-sm bg-red-500/20 hover:bg-red-500/30 text-red-200 px-4 py-2 rounded-lg transition">
            Try Again
          </button>
        </div>
      )}

      {/* Cool Loading State */}
      {(state.status === 'analyzing' || state.status === 'generating') && (
        <div className="relative w-full max-w-3xl mx-auto overflow-hidden rounded-2xl bg-slate-900/80 border border-slate-800 shadow-2xl backdrop-blur-md">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-900/10 to-transparent"></div>
            
            <div className="relative flex flex-col items-center justify-center p-12 min-h-[450px]">
                
                {/* Central Orb Animation */}
                <div className="relative w-48 h-48 mb-10">
                    {/* Outer Rings */}
                    <div className="absolute inset-0 border border-indigo-500/30 rounded-full animate-spin-slow"></div>
                    <div className="absolute inset-4 border border-purple-500/30 rounded-full animate-reverse-spin"></div>
                    <div className="absolute inset-8 border border-dashed border-slate-600/50 rounded-full animate-[spin_20s_linear_infinite]"></div>
                    
                    {/* Glowing Core */}
                    <div className="absolute inset-[30%] bg-gradient-to-tr from-indigo-600/20 to-purple-600/20 rounded-full blur-xl animate-pulse"></div>
                    
                    {/* Center Icon */}
                    <div className="absolute inset-0 flex items-center justify-center text-white/90">
                        {state.status === 'analyzing' ? (
                             <div className="animate-bounce p-4 bg-indigo-500/10 rounded-full backdrop-blur-sm border border-indigo-500/30">
                                <Icons.Brain />
                             </div> 
                        ) : (
                             <div className="animate-pulse p-4 bg-purple-500/10 rounded-full backdrop-blur-sm border border-purple-500/30">
                                <Icons.Sparkles />
                             </div>
                        )}
                    </div>
                </div>

                {/* Status Text */}
                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                    {state.status === 'analyzing' ? 'Deconstructing Problem' : 'Synthesizing Visualization'}
                </h3>
                
                {/* Simulated Terminal Log */}
                <div className="h-8 mb-8 flex items-center justify-center">
                    <p key={loadingMsg} className="text-indigo-200/80 font-mono text-sm animate-[fadeInUp_0.4s_ease-out]">
                        <span className="text-indigo-500 mr-2">➜</span>
                        {loadingMsg}
                    </p>
                </div>

                {/* Progress Bar & Steps */}
                <div className="w-full max-w-sm">
                     <div className="flex items-center justify-between mb-2 px-1">
                        <span className={`text-[10px] font-bold tracking-widest uppercase transition-colors duration-300 ${state.status === 'analyzing' ? 'text-indigo-400' : 'text-slate-600'}`}>
                            1. Analysis
                        </span>
                        <span className={`text-[10px] font-bold tracking-widest uppercase transition-colors duration-300 ${state.status === 'generating' ? 'text-purple-400' : 'text-slate-600'}`}>
                            2. Generation
                        </span>
                     </div>
                     
                     <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden relative">
                        {/* Background Track */}
                        <div className="absolute inset-0 bg-slate-800"></div>
                        
                        {/* Fill */}
                        <div 
                            className={`absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 transition-all duration-[1500ms] ease-in-out ${state.status === 'analyzing' ? 'w-1/2' : 'w-full'}`}
                        >
                            <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/30 to-transparent w-full h-full"></div>
                        </div>
                     </div>
                </div>
            </div>
        </div>
      )}

      {/* Completed State */}
      {state.status === 'completed' && state.analysis && (
        <div className="grid lg:grid-cols-5 gap-8 animate-[fadeInUp_0.5s_ease-out]">
          
          {/* Analysis Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider rounded-full border border-indigo-500/30">
                  {state.analysis.topic}
                </span>
              </div>
              
              <h3 className="text-xl font-semibold text-white mb-4">Understanding the Problem</h3>
              <p className="text-slate-300 leading-relaxed mb-6">
                {state.analysis.explanation}
              </p>

              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                   <Icons.Check />
                   <span>Generated Prompt</span>
                </div>
                <p className="text-xs text-slate-500 font-mono italic opacity-70">
                  "{state.analysis.visualPrompt}"
                </p>
              </div>
            </div>

            <button 
              onClick={onReset}
              className="w-full py-4 rounded-xl border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white transition-all flex items-center justify-center gap-2 text-sm font-semibold hover:border-slate-600 hover:shadow-lg"
            >
              <Icons.Refresh />
              Visualize Another Problem
            </button>
          </div>

          {/* Visualization Column */}
          <div className="lg:col-span-3">
            <div className="relative group rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/10 border border-slate-700 bg-black">
              {state.imageUrl ? (
                <>
                  <img 
                    src={state.imageUrl} 
                    alt="Problem Visualization" 
                    className="w-full h-auto object-contain max-h-[600px]"
                  />
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a 
                      href={state.imageUrl} 
                      download={`visualization-${Date.now()}.png`}
                      className="bg-black/50 hover:bg-black/70 backdrop-blur text-white p-2 rounded-lg block border border-white/10"
                      title="Download Image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    </a>
                  </div>
                </>
              ) : (
                <div className="aspect-video flex items-center justify-center bg-slate-900">
                  <span className="text-slate-500">Image failed to load.</span>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default ResultDisplay;