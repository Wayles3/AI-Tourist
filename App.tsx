
import React, { useState, useCallback, useMemo } from 'react';
import ImageUploader from './components/ImageUploader';
import AnalysisView from './components/AnalysisView';
import LoadingSpinner from './components/LoadingSpinner';
import { analyzeImage, fetchLandmarkHistory, generateSpeech } from './services/geminiService';
import type { AppState, AnalysisResult } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  
  const imageUrl = useMemo(() => {
    return imageFile ? URL.createObjectURL(imageFile) : '';
  }, [imageFile]);

  const handleImageSelect = useCallback(async (file: File) => {
    setAppState('loading');
    setError(null);
    setImageFile(file);
    setAnalysisResult(null);

    try {
      setLoadingMessage('Identifying landmark...');
      const landmarkName = await analyzeImage(file);
      if (!landmarkName) throw new Error('Could not identify a landmark in the image.');

      setLoadingMessage('Researching history...');
      const { history, sources } = await fetchLandmarkHistory(landmarkName);

      setLoadingMessage('Generating audio narration...');
      const audioData = await generateSpeech(history);

      setAnalysisResult({ landmarkName, history, sources, audioData });
      setAppState('results');
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Analysis failed: ${errorMessage}. Please try another image.`);
      setAppState('error');
    } finally {
        setLoadingMessage('');
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState('idle');
    setError(null);
    setAnalysisResult(null);
    setImageFile(null);
    if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
    }
  }, [imageUrl]);

  const renderContent = () => {
    switch (appState) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <LoadingSpinner />
            <p className="mt-4 text-lg text-gray-300">{loadingMessage}</p>
          </div>
        );
      case 'results':
        if (analysisResult && imageUrl) {
          return <AnalysisView result={analysisResult} imageUrl={imageUrl} onReset={handleReset} />;
        }
        // Fallback to error state if result is missing
        setError('Something went wrong displaying the results.');
        setAppState('error');
        return null;
      case 'error':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <p className="text-red-400 text-xl mb-4">{error}</p>
            <button onClick={handleReset} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-6 rounded-full">
              Try Again
            </button>
          </div>
        );
      case 'idle':
      default:
        return <ImageUploader onImageSelect={handleImageSelect} isLoading={appState === 'loading'} />;
    }
  };

  return (
    <main className="h-screen w-screen bg-gray-900 text-white overflow-hidden">
        {renderContent()}
    </main>
  );
};

export default App;
