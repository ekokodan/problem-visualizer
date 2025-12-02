export interface AnalysisResult {
  explanation: string;
  visualPrompt: string;
  topic: string;
}

export interface VisualizationState {
  status: 'idle' | 'analyzing' | 'generating' | 'completed' | 'error';
  error?: string;
  analysis?: AnalysisResult;
  imageUrl?: string;
}

export interface UserInput {
  text: string;
  image: File | null;
}
