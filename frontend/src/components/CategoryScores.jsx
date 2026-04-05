import React from 'react';

const CATEGORY_LABELS = {
  visual_hierarchy: 'Visual Hierarchy',
  typography: 'Typography',
  color_theory: 'Color Theory',
  layout_spacing: 'Layout & Spacing',
  usability: 'Usability',
  accessibility: 'Accessibility',
};

function getBarColor(score) {
  if (score < 4) return 'from-red-500 to-red-600';
  if (score < 7) return 'from-yellow-500 to-yellow-600';
  return 'from-green-500 to-green-600';
}

function getTextColor(score) {
  if (score < 4) return 'text-red-400';
  if (score < 7) return 'text-yellow-400';
  return 'text-green-400';
}

export default function CategoryScores({ scores }) {
  if (!scores || typeof scores !== 'object' || Object.keys(scores).length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
      <h3 className="text-lg font-semibold text-gray-200 mb-5 flex items-center gap-2">
        <span>{'\uD83D\uDCCA'}</span> Category Breakdown
      </h3>
      <div className="space-y-4">
        {Object.entries(scores).map(([key, value]) => {
          const score = Math.max(1, Math.min(10, Number(value) || 0));
          const label = CATEGORY_LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
          const percentage = (score / 10) * 100;

          return (
            <div key={key}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-gray-300 text-sm font-medium">{label}</span>
                <span className={`text-sm font-bold ${getTextColor(score)}`}>
                  {score}/10
                </span>
              </div>
              <div className="w-full h-2.5 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${getBarColor(score)} rounded-full progress-bar-fill`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
