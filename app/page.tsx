'use client';

import { useState } from 'react';
import { ThemeToggle } from './components/ThemeToggle';

export const dynamic = 'force-dynamic';

function CharacterDetails({ characters }: { characters: CharacterDetail[] }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayCount = 10;

  return (
    <div className="mt-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-white dark:bg-gray-700/50 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <span className="text-sm font-semibold text-gray-900 dark:text-white">
          Character Details ({characters.length} characters)
        </span>
        <svg
          className={`w-5 h-5 text-gray-600 dark:text-gray-400 transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      
      {isExpanded && (
        <div className="mt-4 max-h-96 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {characters.map((char, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-700/50 rounded-lg p-3 border border-gray-200 dark:border-gray-600"
              >
                <div className="text-center mb-2">
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {char.character_unicode}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Position: ({char.position.x}, {char.position.y})
                  </p>
                </div>
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Sub: {char.subclass_index}</span>
                  <span>Idx: {char.character_index}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface CharacterDetail {
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  subclass_index: number;
  character_index: number;
  character_unicode: string;
}

interface OCRResponse {
  text: string;
  subclass_index: number;
  character_index: number;
  character_unicode: string;
  total_characters?: number;
  characters?: CharacterDetail[];
}

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OCRResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      setSelectedFile(file);
      setError(null);
      setResult(null);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      console.log('[Frontend] Uploading file:', selectedFile.name, 'Size:', selectedFile.size);

      const response = await fetch('/api/predict', {
        method: 'POST',
        body: formData,
      });

      console.log('[Frontend] Response status:', response.status, response.statusText);

      if (!response.ok) {
        let errorMessage = `Server error: ${response.status} ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          if (errorData.details) {
            console.error('[Frontend] Error details:', errorData.details);
          }
        } catch {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data: OCRResponse = await response.json();
      console.log('[Frontend] Successfully received response:', {
        hasText: !!data.text,
        hasCharacters: !!data.characters,
        charactersCount: data.characters?.length || 0,
        totalCharacters: data.total_characters
      });
      setResult(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process image';
      console.error('[Frontend] Error:', err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-200">
      {/* <ThemeToggle /> */}
      
      <div className="container mx-auto px-4 py-8 sm:py-12 md:py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
              Meitei Mayek OCR
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300">
              Upload an image to recognize Meitei Mayek characters or full text
            </p>
          </div>

          {/* Main Content Card */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 md:p-10">
            {/* Upload Section */}
            <div className="mb-8">
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors duration-200 bg-gray-50 dark:bg-gray-700/50"
              >
                {preview ? (
                  <div className="relative w-full h-full rounded-lg overflow-hidden">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg
                      className="w-12 h-12 mb-4 text-gray-400 dark:text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <p className="mb-2 text-sm sm:text-base text-gray-500 dark:text-gray-400">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                )}
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileSelect}
                />
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleUpload}
                disabled={!selectedFile || loading}
                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  'Recognize Text'
                )}
              </button>
              {selectedFile && (
                <button
                  onClick={handleReset}
                  disabled={loading}
                  className="flex-1 sm:flex-initial px-6 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-gray-800 dark:text-gray-200 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-800 dark:text-red-200 text-sm sm:text-base">{error}</p>
              </div>
            )}

            {/* Result Section */}
            {result && (
              <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  {result.characters ? 'Recognized Text' : 'Recognized Character'}
                </h2>
                
                {/* Main Text Display */}
                <div className="mb-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Recognized Text
                  </p>
                  <div className="bg-white dark:bg-gray-700/50 rounded-lg p-4 sm:p-6">
                    <p className="text-2xl sm:text-3xl md:text-4xl font-semibold text-gray-900 dark:text-white text-center break-words">
                      {result.text}
                    </p>
                  </div>
                </div>

                {/* Single Character - Show Large Character */}
                {!result.characters && (
                  <div className="mb-6">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Character Unicode
                      </p>
                      <div className="text-6xl sm:text-7xl md:text-8xl font-bold text-blue-600 dark:text-blue-400">
                        {result.character_unicode}
                      </div>
                    </div>
                  </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  {result.total_characters !== undefined && (
                    <div className="bg-white dark:bg-gray-700/50 rounded-lg p-4 text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Total Characters
                      </p>
                      <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {result.total_characters}
                      </p>
                    </div>
                  )}
                  <div className="bg-white dark:bg-gray-700/50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Subclass Index
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {result.subclass_index}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-700/50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Character Index
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {result.character_index}
                    </p>
                  </div>
                </div>

                {/* Character Details (for full page) */}
                {result.characters && result.characters.length > 0 && (
                  <CharacterDetails characters={result.characters} />
                )}
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Powered by FastAPI OCR Engine</p>
          </div>
        </div>
      </div>
    </div>
  );
}
