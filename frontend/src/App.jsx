import React, { useState } from 'react';
import ModeSelector from './components/ModeSelector';
import UploadZone from './components/UploadZone';
import LoadingScreen from './components/LoadingScreen';
import ReviewResults from './components/ReviewResults';

export default function App() {
  const [imageUrl, setImageUrl] = useState(null);
  const [designId, setDesignId] = useState(null);
  const [mode, setMode] = useState('brutal');
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (file) => {
    setError('');
    setLoading(true);
    setReview(null);

    try {
      // Step 1: Upload the file
      const formData = new FormData();
      formData.append('file', file);

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}));
        throw new Error(errData.detail || `Upload failed with status ${uploadRes.status}`);
      }

      const uploadData = await uploadRes.json();
      setDesignId(uploadData.design_id);
      setImageUrl(uploadData.image_url);

      // Step 2: Analyze the design
      const analyzeRes = await fetch(
        `/api/analyze/${uploadData.design_id}?mode=${mode}`,
        { method: 'POST' }
      );

      if (!analyzeRes.ok) {
        const errData = await analyzeRes.json().catch(() => ({}));
        throw new Error(errData.detail || `Analysis failed with status ${analyzeRes.status}`);
      }

      const reviewData = await analyzeRes.json();
      setReview(reviewData);
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageUrl(null);
    setDesignId(null);
    setReview(null);
    setError('');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{'\uD83D\uDD25'}</span>
            <div>
              <h1 className="text-2xl font-black tracking-tight fire-glow">
                RoastMyUI
              </h1>
              <p className="text-gray-500 text-xs -mt-0.5">AI Design Roaster</p>
            </div>
          </div>
          {review && (
            <button
              onClick={handleReset}
              className="text-sm text-gray-400 hover:text-orange-400 transition-colors"
            >
              + New Roast
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero section - only show when no review and not loading */}
        {!review && !loading && (
          <div className="text-center mb-10">
            <h2 className="text-4xl font-black mb-3">
              Upload your UI.{' '}
              <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                Get roasted.
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Our AI will brutally (or constructively) review your UI design.
              Choose your roast level and prepare yourself.
            </p>
          </div>
        )}

        {/* Error display */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-center">
            <p className="font-medium">{'\u26A0\uFE0F'} {error}</p>
            <button
              onClick={handleReset}
              className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Upload flow */}
        {!review && !loading && (
          <div className="space-y-8">
            <ModeSelector mode={mode} onChange={setMode} />
            <UploadZone onUpload={handleUpload} />
          </div>
        )}

        {/* Loading state */}
        {loading && <LoadingScreen mode={mode} />}

        {/* Results */}
        {review && (
          <ReviewResults
            review={review}
            imageUrl={imageUrl}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>
            Built with {'\uD83D\uDD25'} and AI. Your designs are analyzed by{' '}
            <span className="text-gray-400">kimi-k2.5:cloud</span> via Ollama.
          </p>
        </div>
      </footer>
    </div>
  );
}
