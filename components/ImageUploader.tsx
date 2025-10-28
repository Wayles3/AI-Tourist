
import React, { useRef } from 'react';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="max-w-2xl">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-4">
          AI Photo Tourist
        </h1>
        <p className="text-lg md:text-xl text-gray-300 mb-8">
          Discover the story behind any landmark. Upload a photo and let our AI be your personal tour guide with a narrated history.
        </p>
        <button
          onClick={handleButtonClick}
          disabled={isLoading}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 ease-in-out transform hover:scale-105 disabled:bg-indigo-400 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Processing...' : 'Upload a Landmark Photo'}
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
        />
      </div>
    </div>
  );
};

export default ImageUploader;
