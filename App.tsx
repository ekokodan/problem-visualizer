import React, { useState, useEffect } from 'react';
import ApiKeySelector from './components/ApiKeySelector';
import InputForm from './components/InputForm';
import ResultDisplay from './components/ResultDisplay';
import { hasSelectedApiKey, analyzeProblem, generateVisualization } from './services/geminiService';
import { VisualizationState } from './types';
import { Icons } from './constants';

function App() {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [checkingKey, setCheckingKey] = useState<boolean>(true);
  
  const [vizState, setVizState] = useState<VisualizationState>({
    status: 'idle',
  });

  // Check for API key on mount
  useEffect(() => {
    const checkKey = async () => {
      try {
        const selected = await hasSelectedApiKey();
        setHasKey(selected);
      } catch (e) {
        console.error("Error checking API key status", e);
      } finally {
        setCheckingKey(false);
      }
    };
    checkKey();
  }, []);

  const handleKeySelected = () => {
    // Optimistic update as per instructions (assume success)
    setHasKey(true);
  };

  const handleVisualize = async (text: string, file: File | null) => {
    setVizState({ status: 'analyzing' });

    try {
      // Step 1: Analyze text/image to get context and prompt
      const analysis = await analyzeProblem(text, file);
      
      setVizState({ 
        status: 'generating', 
        analysis 
      });

      // Step 2: Generate high-quality image
      const imageUrl = await generateVisualization(analysis.visualPrompt);

      setVizState({
        status: 'completed',
        analysis,
        imageUrl
      });

    } catch (error: any) {
      console.error("Visualization Pipeline Failed:", error);
      
      // If error is related to API key (404/not found often means key issue in this context), reset
      if (error.message && error.message.includes("Requested entity was not found")) {
        setHasKey(false);
        setVizState({ status: 'error', error: "API Key session expired or invalid. Please select your key again." });
      } else {
        setVizState({ 
          status: 'error', 
          error: error.message || "An unexpected error occurred during processing." 
        });
      }
    }
  };

  const resetState = () => {
    setVizState({ status: 'idle' });
  };

  // Loading screen for initial key check
  if (checkingKey) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Key Selection Modal
  if (!hasKey) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <ApiKeySelector onKeySelected={handleKeySelected} />
      </div>
    );
  }

  // Main App Interface
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 w-8 h-8 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Icons.Brain />
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Problem Viz Pro
            </span>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-xs text-slate-400 font-medium">Gemini 3 Pro Active</span>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
        
        {/* Intro Text (Only show when idle) */}
        {vizState.status === 'idle' && (
          <div className="text-center mb-12 animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-white">
              Visualize Complexity in <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Seconds</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Upload a physics problem, describe a geometry proof, or explore linguistic structures. 
              Our AI creates crystal-clear diagrams to help you understand better.
            </p>
          </div>
        )}

        {/* Input Form - only show if not completed (to keep UI clean) or if idle */}
        {(vizState.status === 'idle' || vizState.status === 'error') && (
          <InputForm 
            onSubmit={handleVisualize} 
            isProcessing={vizState.status === 'analyzing' || vizState.status === 'generating'} 
          />
        )}

        {/* Results */}
        <ResultDisplay 
          state={vizState} 
          onReset={resetState} 
        />

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 mt-auto py-8 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} Problem Viz Pro. Powered by Google Gemini 3.</p>
      </footer>
    </div>
  );
}

export default App;
