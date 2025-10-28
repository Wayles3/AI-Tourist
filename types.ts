
export type AppState = 'idle' | 'loading' | 'results' | 'error';

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface AnalysisResult {
  landmarkName: string;
  history: string;
  sources: GroundingSource[];
  audioData: string; // base64 encoded audio string
}
