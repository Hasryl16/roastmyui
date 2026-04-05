import React from 'react';
import CategoryScores from './CategoryScores';
import RoastCard from './RoastCard';

const GRADE_COLORS = {
  fire: 'from-orange-500 to-red-500',
  good: 'from-green-500 to-emerald-600',
  okay: 'from-yellow-500 to-amber-600',
  needs_help: 'from-orange-500 to-orange-700',
  disaster: 'from-red-500 to-red-700',
};

const GRADE_LABELS = {
  fire: 'FIRE',
  good: 'GOOD',
  okay: 'OKAY',
  needs_help: 'NEEDS HELP',
  disaster: 'DISASTER',
};

const GRADE_EMOJI = {
  fire: '\uD83D\uDD25',
  good: '\uD83D\uDC4D',
  okay: '\uD83D\uDE10',
  needs_help: '\uD83D\uDE2C',
  disaster: '\uD83D\uDCA9',
};

export default function ReviewResults({ review, imageUrl, onReset }) {
  if (!review) return null;

  const score = review.overall_score || 0;
  const grade = review.grade || 'okay';
  const gradientClass = GRADE_COLORS[grade] || 'from-gray-500 to-gray-700';
  const processingTime = review.processing_time_ms
    ? `${(review.processing_time_ms / 1000).toFixed(1)}s`
    : null;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Score card */}
      <div className={`bg-gradient-to-br ${gradientClass} rounded-2xl p-8 text-center shadow-2xl relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10">
          <div className="text-6xl mb-2">{GRADE_EMOJI[grade] || ''}</div>
          <div className="text-7xl font-black text-white mb-2">
            {score}
            <span className="text-3xl font-normal text-white/70">/100</span>
          </div>
          <div className="inline-block bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-bold tracking-wider">
            {GRADE_LABELS[grade] || grade?.toUpperCase()}
          </div>
          {processingTime && (
            <p className="text-white/50 text-xs mt-3">Analyzed in {processingTime}</p>
          )}
        </div>
      </div>

      {/* Uploaded image thumbnail */}
      {imageUrl && (
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
          <img
            src={imageUrl}
            alt="Uploaded design"
            className="max-h-48 mx-auto rounded-lg border border-gray-600"
          />
        </div>
      )}

      {/* Roast text */}
      {review.roast_text && (
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center gap-2">
            <span>{'\uD83D\uDD25'}</span> The Roast
          </h3>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {review.roast_text}
          </p>
        </div>
      )}

      {/* Analysis text (constructive mode) */}
      {review.analysis_text && (
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center gap-2">
            <span>{'\uD83D\uDD0D'}</span> Detailed Analysis
          </h3>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {review.analysis_text}
          </p>
        </div>
      )}

      {/* Positives */}
      {review.positive_points && review.positive_points.length > 0 && (
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-green-400 mb-3 flex items-center gap-2">
            <span>{'\u2705'}</span> What Works
          </h3>
          <ul className="space-y-2">
            {review.positive_points.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300">
                <span className="text-green-400 mt-0.5 shrink-0">{'\u2714'}</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Negatives */}
      {review.negative_points && review.negative_points.length > 0 && (
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-red-400 mb-3 flex items-center gap-2">
            <span>{'\u274C'}</span> What Needs Work
          </h3>
          <ul className="space-y-2">
            {review.negative_points.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300">
                <span className="text-red-400 mt-0.5 shrink-0">{'\u2718'}</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Category Scores */}
      {review.category_scores && (
        <CategoryScores scores={review.category_scores} />
      )}

      {/* Suggestions */}
      {review.suggestions && review.suggestions.length > 0 && (
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center gap-2">
            <span>{'\uD83D\uDCA1'}</span> Suggestions
          </h3>
          <ul className="space-y-2">
            {review.suggestions.map((suggestion, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300">
                <span className="text-blue-400 mt-0.5 shrink-0">{`${i + 1}.`}</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Shareable Roast Card */}
      <div>
        <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center gap-2">
          <span>{'\uD83C\uDF1F'}</span> Share Your Roast
        </h3>
        <RoastCard review={review} imageUrl={imageUrl} />
      </div>

      {/* Reset button */}
      <div className="text-center pt-4 pb-8">
        <button
          onClick={onReset}
          className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-8 py-3 rounded-xl text-lg font-semibold transition-all hover:scale-105 border border-gray-600"
        >
          {'\uD83D\uDD25'} Roast Another
        </button>
      </div>
    </div>
  );
}
