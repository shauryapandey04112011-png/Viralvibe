import React, { useState, useEffect } from 'react';

const LOADING_STEPS = [
  "Initializing DeepVision AI...",
  "Extracting frame sequences...",
  "Analyzing editing dynamics...",
  "Calculating engagement probability...",
  "Benchmarking against viral patterns...",
  "Generating growth strategies...",
  "Finalizing your studio report..."
];

const LoadingScreen: React.FC = () => {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setStepIndex((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 2500);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 2;
      });
    }, 100);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center py-20 px-4 animate-in fade-in zoom-in-95 duration-700">
      {/* Abstract AI Core Animation */}
      <div className="relative mb-16">
        <div className="absolute inset-0 bg-indigo-500/20 blur-[60px] rounded-full animate-pulse"></div>
        <div className="relative w-32 h-32 flex items-center justify-center">
          {/* Rotating Rings */}
          <div className="absolute inset-0 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-[spin_3s_linear_infinite]"></div>
          <div className="absolute inset-2 border-4 border-purple-500/10 border-b-purple-500 rounded-full animate-[spin_2s_linear_infinite_reverse]"></div>
          <div className="absolute inset-4 border-4 border-pink-500/10 border-l-pink-500 rounded-full animate-[spin_4s_linear_infinite]"></div>
          
          {/* Central Logo */}
          <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40 z-10">
            <span className="text-3xl font-black text-white">V</span>
          </div>
        </div>
      </div>

      <div className="text-center space-y-4 mb-12 relative z-10">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">
          Crafting your <span className="gradient-text">Viral Strategy</span>
        </h2>
        <div className="h-6 flex items-center justify-center">
           <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-[10px] animate-in slide-in-from-bottom-2 duration-500 key={stepIndex}">
            {LOADING_STEPS[stepIndex]}
          </p>
        </div>
      </div>

      {/* Progress Bar System */}
      <div className="w-full max-w-md space-y-3">
        <div className="flex justify-between items-end px-1">
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Neural Load</span>
          <span className="text-sm font-black text-indigo-400">{Math.floor(progress)}%</span>
        </div>
        <div className="h-3 w-full bg-gray-900 rounded-full p-1 border border-white/5 overflow-hidden">
          <div 
            className="h-full gradient-bg rounded-full transition-all duration-300 ease-out relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite] skew-x-[-20deg]"></div>
          </div>
        </div>
        <p className="text-center text-[9px] text-gray-600 font-medium uppercase tracking-widest">
          High-fidelity processing takes up to 15 seconds
        </p>
      </div>

      {/* Background Decor */}
      <div className="mt-20 flex space-x-8 opacity-20">
        <div className="flex flex-col items-center">
          <div className="w-1 h-8 bg-gray-700 rounded-full mb-2"></div>
          <div className="text-[8px] font-black text-gray-500 uppercase">Vision</div>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-1 h-12 bg-indigo-500 rounded-full mb-2"></div>
          <div className="text-[8px] font-black text-indigo-400 uppercase">Logic</div>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-1 h-6 bg-gray-700 rounded-full mb-2"></div>
          <div className="text-[8px] font-black text-gray-500 uppercase">Growth</div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(-20deg); }
          100% { transform: translateX(200%) skewX(-20deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;