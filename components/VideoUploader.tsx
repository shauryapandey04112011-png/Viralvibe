import React, { useRef, useState, useEffect } from 'react';

interface VideoUploaderProps {
  onAnalysisStart: () => void;
  onAnalysisComplete: (frames: string[], fileName: string, videoUrl: string) => void;
  isPro?: boolean;
}

const VideoUploader: React.FC<VideoUploaderProps> = ({ onAnalysisStart, onAnalysisComplete, isPro = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);
  const [dailyCount, setDailyCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Daily limit logic using localStorage
  useEffect(() => {
    const checkLimit = () => {
      const today = new Date().toDateString();
      const storedData = localStorage.getItem('viralvibe_usage');
      if (storedData) {
        const { date, count } = JSON.parse(storedData);
        if (date === today) {
          setDailyCount(count);
        } else {
          setDailyCount(0);
          localStorage.setItem('viralvibe_usage', JSON.stringify({ date: today, count: 0 }));
        }
      }
    };
    checkLimit();
  }, []);

  const updateUsage = () => {
    const today = new Date().toDateString();
    const newCount = dailyCount + 1;
    setDailyCount(newCount);
    localStorage.setItem('viralvibe_usage', JSON.stringify({ date: today, count: newCount }));
  };

  const extractFrames = async (file: File): Promise<{ frames: string[], url: string }> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const frames: string[] = [];
      const url = URL.createObjectURL(file);

      video.src = url;
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;

      video.onloadedmetadata = () => {
        if (video.duration > 60) {
          URL.revokeObjectURL(url);
          reject({ 
            title: 'Duration Limit Exceeded', 
            message: `Your video is ${Math.round(video.duration)}s. Free analysis is optimized for clips under 60 seconds.` 
          });
          return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const captureTimes = [0.1, video.duration * 0.3, video.duration * 0.6, video.duration * 0.9];
        let currentIdx = 0;

        const capture = () => {
          if (currentIdx >= captureTimes.length) {
            resolve({ frames, url });
            return;
          }
          video.currentTime = captureTimes[currentIdx];
        };

        video.onseeked = () => {
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            frames.push(canvas.toDataURL('image/jpeg', 0.8));
            currentIdx++;
            capture();
          }
        };
        capture();
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject({ title: 'Processing Error', message: 'The video file could not be loaded. Please try a different format (MP4/MOV).' });
      };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = async (file: File) => {
    setError(null);

    // 1. Daily Limit Check
    if (!isPro && dailyCount >= 1) {
      setError({ 
        title: 'Daily Limit Reached', 
        message: 'Free tier users are limited to 1 analysis per 24h. Upgrade to Pro for unlimited uploads.' 
      });
      return;
    }

    // 2. Type Check
    if (!file.type.startsWith('video/')) {
      setError({ title: 'Invalid Format', message: 'Please upload a valid video file (MP4, MOV, or WEBM).' });
      return;
    }

    // 3. Size Check (200MB)
    if (file.size > 200 * 1024 * 1024) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setError({ 
        title: 'File Too Large', 
        message: `${sizeMB}MB detected. Our max limit for HQ processing is 200MB.` 
      });
      return;
    }

    try {
      onAnalysisStart();
      const { frames, url } = await extractFrames(file);
      updateUsage();
      onAnalysisComplete(frames, file.name, url);
    } catch (err: any) {
      setError(err?.title ? err : { title: 'Analysis Failed', message: 'Something went wrong while processing frames.' });
      console.error(err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative p-12 md:p-16 rounded-[3rem] glass-card border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center text-center ${
          isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' : 'border-white/10 hover:border-white/20'
        } ${error ? 'border-red-500/30' : ''}`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-[3rem] pointer-events-none"></div>
        
        <div className={`w-20 h-20 gradient-bg rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-indigo-500/40 transition-transform duration-500 ${isDragging ? 'scale-110 rotate-6' : 'hover:rotate-3'} ${error ? 'grayscale opacity-50' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        
        <h2 className="text-3xl md:text-4xl font-black mb-3 tracking-tight">AI Viral Dissection</h2>
        <p className="text-gray-400 text-sm max-w-md mb-10 font-medium">
          Upload your latest clip to verify its <span className="text-indigo-400 font-bold">viral potential</span> before you post.
        </p>

        {error && (
          <div className="mb-10 p-6 bg-red-500/10 border border-red-500/20 text-left rounded-3xl animate-in fade-in slide-in-from-top-4 duration-300 max-w-sm">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-xl">⚠️</span>
              <h4 className="text-sm font-black text-red-400 uppercase tracking-widest">{error.title}</h4>
            </div>
            <p className="text-xs text-red-300/80 font-medium leading-relaxed">
              {error.message}
            </p>
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/*"
          className="hidden"
        />

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs sm:max-w-md">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 px-8 py-4 gradient-bg rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-95 transition-all text-white"
          >
            Select Video
          </button>
          <div className="hidden sm:flex items-center justify-center px-6 text-gray-600 font-black text-[9px] uppercase tracking-widest border border-white/5 rounded-2xl">
            Drop MP4 / MOV
          </div>
        </div>

        {/* Requirements & Daily Usage Section */}
        <div className="mt-12 pt-8 border-t border-white/5 w-full max-w-lg grid grid-cols-1 sm:grid-cols-3 gap-6">
          <RequirementItem 
            label="Size Limit" 
            value="200MB Max" 
            isRed={error?.title === 'File Too Large'} 
          />
          <RequirementItem 
            label="Duration" 
            value="60s Max" 
            isRed={error?.title === 'Duration Limit Exceeded'} 
          />
          <RequirementItem 
            label="Usage (Free)" 
            value={`${dailyCount} / 1 daily`} 
            isRed={!isPro && dailyCount >= 1} 
          />
        </div>
      </div>
      
      {!isPro && dailyCount >= 1 && (
        <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-xl">💎</span>
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Unlock Unlimited Daily Analyses with Pro</p>
          </div>
          <button className="text-[10px] font-black text-white bg-indigo-500 px-4 py-2 rounded-lg hover:bg-indigo-400 transition-colors uppercase tracking-widest">Upgrade</button>
        </div>
      )}
    </div>
  );
};

const RequirementItem = ({ label, value, isRed }: { label: string; value: string; isRed?: boolean }) => (
  <div className="flex flex-col items-center">
    <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">{label}</span>
    <div className={`px-4 py-1 rounded-full border transition-colors ${isRed ? 'bg-red-500/10 border-red-500 text-red-400' : 'bg-gray-900 border-white/10 text-gray-400'}`}>
      <span className="text-[10px] font-black whitespace-nowrap">{value}</span>
    </div>
  </div>
);

export default VideoUploader;