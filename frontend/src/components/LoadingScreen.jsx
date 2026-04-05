import React, { useEffect, useState } from 'react';

const brutalMessages = [
  'Preparing the roast...',
  'Sharpening the insults...',
  'Loading savage mode...',
  'Warming up the burn unit...',
  'Finding the design flaws...',
  'Calibrating the brutality meter...',
  'This might hurt a little...',
];

const constructiveMessages = [
  'Analyzing your design...',
  'Evaluating visual hierarchy...',
  'Checking typography choices...',
  'Reviewing color theory...',
  'Assessing usability patterns...',
  'Measuring accessibility compliance...',
  'Compiling professional feedback...',
];

const quickMessages = [
  'Quick scan in progress...',
  'Speed-reading your pixels...',
  'Almost there...',
  'Forming a hot take...',
];

const messageMap = {
  brutal: brutalMessages,
  constructive: constructiveMessages,
  quick: quickMessages,
};

export default function LoadingScreen({ mode }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [dots, setDots] = useState('');
  const messages = messageMap[mode] || brutalMessages;

  useEffect(() => {
    const msgInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    return () => clearInterval(msgInterval);
  }, [messages]);

  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);
    return () => clearInterval(dotInterval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-8">
      <div className="text-6xl spin-slow inline-block">
        {'\uD83D\uDD25'}
      </div>

      <div className="text-center space-y-2">
        <p className="text-xl text-gray-200 font-medium">
          {messages[messageIndex]}
        </p>
        <p className="text-orange-400 text-sm font-mono tracking-widest h-5">
          {dots || '\u00A0'}
        </p>
      </div>

      <div className="w-64 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
          style={{
            animation: 'loading-bar 2s ease-in-out infinite',
            width: '60%',
          }}
        />
      </div>

      <style>{`
        @keyframes loading-bar {
          0% { width: 10%; margin-left: 0; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 10%; margin-left: 90%; }
        }
      `}</style>

      <p className="text-gray-600 text-xs">
        {mode === 'quick' ? 'This should be fast...' : 'This usually takes 10-30 seconds'}
      </p>
    </div>
  );
}
