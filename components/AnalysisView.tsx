
import React, { useEffect } from 'react';
import type { AnalysisResult } from '../types';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

interface AnalysisViewProps {
  result: AnalysisResult;
  imageUrl: string;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, imageUrl, onReset }) => {
  const { play, pause, isPlaying, isReady, loadAudio } = useAudioPlayer();

  useEffect(() => {
    if (result.audioData) {
      loadAudio(result.audioData);
    }
  }, [result.audioData, loadAudio]);

  const togglePlay = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };
  
  return (
    <div className="relative w-full h-full overflow-hidden">
      <img src={imageUrl} alt="Uploaded landmark" className="absolute inset-0 w-full h-full object-cover blur-sm scale-105" />
      <div className="absolute inset-0 bg-black bg-opacity-60"></div>

      <div className="relative h-full flex flex-col p-4 md:p-8 overflow-y-auto">
        <div className="flex-grow flex flex-col justify-center">
            <div className="max-w-4xl mx-auto w-full bg-gray-800 bg-opacity-70 backdrop-blur-md rounded-2xl shadow-2xl p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{result.landmarkName}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={togglePlay}
                disabled={!isReady}
                className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white hover:bg-indigo-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
              >
                {isPlaying ? (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v4a1 1 0 11-2 0V8z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
              <p className="text-gray-300 italic">{isReady ? "Press play for your audio tour" : "Preparing audio..."}</p>
            </div>
            
            <p className="text-gray-200 text-base md:text-lg leading-relaxed mb-6">{result.history}</p>

            {result.sources.length > 0 && (
                <div>
                <h3 className="text-lg font-semibold text-gray-100 mb-2">Sources:</h3>
                <ul className="list-disc list-inside space-y-1">
                    {result.sources.map((source, index) => (
                    <li key={index} className="text-sm">
                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors">
                        {source.title}
                        </a>
                    </li>
                    ))}
                </ul>
                </div>
            )}
            </div>
        </div>
        <div className="flex-shrink-0 text-center pt-6">
            <button
                onClick={onReset}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-6 rounded-full text-md transition-colors duration-300"
            >
                Analyze Another Photo
            </button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
