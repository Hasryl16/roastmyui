import React, { useState } from 'react';

const GRADE_COLORS = {
  fire: 'bg-orange-500',
  good: 'bg-green-500',
  okay: 'bg-yellow-500',
  needs_help: 'bg-orange-600',
  disaster: 'bg-red-500',
};

const GRADE_LABELS = {
  fire: 'FIRE',
  good: 'GOOD',
  okay: 'OKAY',
  needs_help: 'NEEDS HELP',
  disaster: 'DISASTER',
};

export default function RoastCard({ review, imageUrl }) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!review) return null;

  const score = review.overall_score || 0;
  const grade = review.grade || 'okay';
  const roastText = review.roast_text || review.analysis_text || '';
  const truncatedRoast = roastText.length > 150 ? roastText.slice(0, 150) + '...' : roastText;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/review/${review.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadCard = async () => {
    if (!review.id) return;
    setDownloading(true);
    try {
      const response = await fetch(`/api/reviews/${review.id}/roast-card`);
      if (!response.ok) throw new Error('Failed to generate card');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `roast-card-${review.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700 overflow-hidden shadow-xl">
      {/* Card header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 px-6 py-3">
        <div className="flex justify-between items-center">
          <span className="text-white font-bold text-lg">{'\uD83D\uDD25'} RoastMyUI</span>
          <span className="text-white/80 text-sm">{review.mode?.toUpperCase()} MODE</span>
        </div>
      </div>

      <div className="p-6">
        {/* Score and grade row */}
        <div className="flex items-center gap-4 mb-4">
          <div className="text-5xl font-black text-white">
            {score}
            <span className="text-2xl text-gray-400 font-normal">/100</span>
          </div>
          <span className={`${GRADE_COLORS[grade] || 'bg-gray-500'} text-white px-3 py-1 rounded-lg text-sm font-bold`}>
            {GRADE_LABELS[grade] || grade?.toUpperCase()}
          </span>
        </div>

        {/* Roast text */}
        <p className="text-gray-300 text-sm leading-relaxed mb-6">
          {truncatedRoast}
        </p>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-200 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors"
          >
            {copied ? (
              <>
                <span>{'\u2705'}</span> Copied!
              </>
            ) : (
              <>
                <span>{'\uD83D\uDD17'}</span> Share Link
              </>
            )}
          </button>
          <button
            onClick={handleDownloadCard}
            disabled={downloading}
            className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition-colors"
          >
            {downloading ? (
              <>Generating...</>
            ) : (
              <>
                <span>{'\uD83D\uDCE5'}</span> Download Card
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
