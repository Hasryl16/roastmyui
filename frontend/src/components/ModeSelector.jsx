import React from 'react';

const modes = [
  {
    id: 'brutal',
    emoji: '\uD83D\uDD25',
    label: 'Brutal',
    description: 'Savage, hilarious roast. No mercy. Meme-worthy destruction of your design.',
  },
  {
    id: 'constructive',
    emoji: '\uD83C\uDF93',
    label: 'Constructive',
    description: 'Professional UX review with detailed scores, analysis, and actionable suggestions.',
  },
  {
    id: 'quick',
    emoji: '\u26A1',
    label: 'Quick',
    description: 'Fast 3-sentence take. Perfect when you just need a quick gut check.',
  },
];

export default function ModeSelector({ mode, onChange }) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <h3 className="text-gray-400 text-sm font-medium mb-3 text-center uppercase tracking-wider">
        Choose your roast level
      </h3>
      <div className="flex gap-3 justify-center mb-3">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            className={`
              flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm
              transition-all duration-200 border
              ${
                mode === m.id
                  ? 'bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/20'
                  : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500'
              }
            `}
          >
            <span className="text-lg">{m.emoji}</span>
            {m.label}
          </button>
        ))}
      </div>
      <p className="text-gray-500 text-sm text-center">
        {modes.find((m) => m.id === mode)?.description}
      </p>
    </div>
  );
}
