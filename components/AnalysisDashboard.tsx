import React, { useState, useRef, useEffect } from 'react';
import { AnalysisResults, ChatMessage, AnalysisMoment } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Radar as RadarComponent } from 'recharts';
import { askStrategist } from '../services/geminiService';

interface AnalysisDashboardProps {
  results?: AnalysisResults | null;
  videoUrl?: string | null;
  thumbnail?: string | null;
  onReset: () => void;
  isLoading?: boolean;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ results, videoUrl, thumbnail, onReset, isLoading = false }) => {
  const [selectedThumbnail, setSelectedThumbnail] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [activeMoment, setActiveMoment] = useState<AnalysisMoment | null>(null);
  
  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatSources, setChatSources] = useState<{title: string, uri: string}[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const handleTimeUpdate = () => setCurrentTime(video.currentTime);
      const handleLoadedMetadata = () => setDuration(video.duration);
      video.addEventListener('timeupdate', handleTimeUpdate);
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [videoUrl]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    try {
      const history = chatMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await askStrategist(userMsg, history);
      setChatMessages(prev => [...prev, { role: 'model', text: response.text || "I'm processing that trend right now..." }]);
      if (response.sources) {
        setChatSources(prev => [...prev, ...response.sources]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'model', text: "Sorry, my viral sensors are offline." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const copyHashtags = () => {
    if (!results?.suggestedHashtags) return;
    const text = results.suggestedHashtags.join(' ');
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const seekToMoment = (timePercent: number) => {
    if (videoRef.current && duration) {
      videoRef.current.currentTime = timePercent * duration;
      videoRef.current.play();
    }
  };

  if (isLoading || !results) {
    return (
      <div className="w-full max-w-7xl mx-auto space-y-8 pb-20 animate-pulse">
        <div className="flex justify-between items-end px-2">
          <div className="space-y-3">
            <div className="h-10 w-64 bg-gray-800 rounded-2xl"></div>
            <div className="h-3 w-40 bg-gray-800/50 rounded-lg"></div>
          </div>
          <div className="h-10 w-32 bg-gray-800 rounded-xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-[450px] w-full bg-gray-900/40 rounded-[2.5rem] border border-white/5"></div>
            <div className="h-[200px] w-full bg-gray-900/20 rounded-[2.5rem] border border-white/5"></div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="h-[380px] w-full bg-gray-900/40 rounded-[2.5rem] border border-white/5"></div>
            <div className="h-[200px] w-full bg-gray-900/40 rounded-[2.5rem] border border-white/5"></div>
          </div>

          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-8 rounded-[2.5rem] border-white/5 space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-2xl bg-gray-800"></div>
                  <div className="h-4 w-24 bg-gray-800 rounded-lg"></div>
                </div>
                <div className="space-y-3">
                  <div className="h-3 w-full bg-gray-800/50 rounded-md"></div>
                  <div className="h-3 w-full bg-gray-800/50 rounded-md"></div>
                  <div className="h-3 w-2/3 bg-gray-800/50 rounded-md"></div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-12 glass-card p-10 rounded-[2.5rem] border-white/5 flex flex-col items-center">
            <div className="h-6 w-64 bg-gray-800 rounded-lg mb-12"></div>
            <div className="w-64 h-64 rounded-full border-4 border-dashed border-gray-800/30 flex items-center justify-center">
              <div className="w-32 h-32 rounded-full border-4 border-dashed border-gray-800/10"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const radarData = [
    { subject: 'Engagement', A: results.factors.engagement, fullMark: 100 },
    { subject: 'Creativity', A: results.factors.creativity, fullMark: 100 },
    { subject: 'Emotion', A: results.factors.emotion, fullMark: 100 },
    { subject: 'Editing', A: results.factors.editing, fullMark: 100 },
    { subject: 'Retention', A: results.factors.retention, fullMark: 100 },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end px-2 gap-4">
        <div>
          <div className="flex items-center space-x-3">
             <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping"></div>
             <h2 className="text-4xl font-black text-white tracking-tight">Viral Performance Studio</h2>
          </div>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] mt-2">Advanced Deep-Vision analysis active</p>
        </div>
        <button onClick={onReset} className="px-6 py-2.5 bg-gray-900 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-colors">
          Analyze New Clip
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card overflow-hidden rounded-[2.5rem] bg-black border border-white/5 relative group shadow-2xl shadow-indigo-500/10 p-4">
            <video 
              ref={videoRef}
              src={videoUrl || ''} 
              className="w-full aspect-video object-contain rounded-[1.5rem]"
              controls={false}
              onClick={() => {
                if(videoRef.current?.paused) videoRef.current.play();
                else videoRef.current?.pause();
              }}
            />
            
            <div className="absolute top-8 left-8 flex flex-col space-y-2 pointer-events-none">
              <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Moment Tracking Active</span>
              </div>
            </div>

            <div className="mt-6 px-4 pb-4">
              <div className="relative h-2 w-full bg-gray-800 rounded-full mb-8 group/timeline cursor-pointer" 
                   onClick={(e) => {
                     const rect = e.currentTarget.getBoundingClientRect();
                     const x = e.clientX - rect.left;
                     seekToMoment(x / rect.width);
                   }}>
                <div 
                  className="absolute top-0 left-0 h-full bg-indigo-500 rounded-full transition-all duration-100 ease-linear pointer-events-none shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                ></div>

                {results.moments.map((moment, i) => (
                  <div 
                    key={i}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 group/marker cursor-pointer z-20"
                    style={{ left: `${moment.time * 100}%` }}
                    onMouseEnter={() => setActiveMoment(moment)}
                    onMouseLeave={() => setActiveMoment(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      seekToMoment(moment.time);
                    }}
                  >
                    <div className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${activeMoment === moment ? 'scale-150 border-white bg-indigo-500 shadow-[0_0_15px_white]' : 'border-indigo-500 bg-black hover:scale-125'}`}></div>
                    
                    <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-48 p-3 glass-card rounded-xl border border-indigo-500/30 transition-all duration-300 pointer-events-none ${activeMoment === moment ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95'}`}>
                      <p className="text-[10px] font-black uppercase text-indigo-400 mb-1">{moment.type} • {(moment.time * 100).toFixed(0)}%</p>
                      <p className="text-xs font-bold text-white mb-1 leading-tight">{moment.label}</p>
                      <p className="text-[9px] text-gray-500 leading-relaxed">{moment.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-4 mt-4">
                {results.moments.map((moment, i) => (
                  <button 
                    key={i}
                    onClick={() => seekToMoment(moment.time)}
                    className="flex flex-col items-center group/btn"
                  >
                    <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2 group-hover/btn:text-indigo-400 transition-colors">Moment {i+1}</div>
                    <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-500 ${currentTime / duration >= moment.time ? 'bg-indigo-500' : 'bg-transparent'}`}></div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-[2.5rem] flex flex-col h-[400px] border border-white/5 overflow-hidden">
             <div className="p-4 border-b border-white/5 bg-gray-900/30 flex items-center space-x-3">
                <span className="text-lg">🧠</span>
                <h4 className="text-xs font-black uppercase tracking-widest">Viral Strategist</h4>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-900/10 no-scrollbar">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-[13px] ${msg.role === 'user' ? 'bg-indigo-600' : 'bg-gray-800 border border-white/5'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
             </div>
             <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a question..."
                  className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
             </form>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
            <div className="glass-card p-8 rounded-[2.5rem] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="relative w-36 h-36 mb-6">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-900"/>
                      <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={402} strokeDashoffset={402 - (402 * results.overallScore) / 100} strokeLinecap="round" className="text-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all duration-1000"/>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black">{results.overallScore}%</span>
                      <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest mt-1">Viral Score</span>
                    </div>
                </div>
                <div className="text-center w-full">
                    <div className="inline-block px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-6">
                      Category: {results.viralCategory}
                    </div>
                    
                    <div className="mb-8 px-2">
                        <div className="flex items-center justify-between mb-3 px-2">
                            <h4 className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Optimized Tags</h4>
                            <button onClick={copyHashtags} className={`text-[8px] font-black uppercase tracking-widest transition-all ${isCopied ? 'text-emerald-400' : 'text-indigo-400 hover:text-indigo-300'}`}>
                                {isCopied ? '✓ Copied' : 'Copy All'}
                            </button>
                        </div>
                        <div className="flex flex-wrap justify-center gap-2">
                            {results.suggestedHashtags.map((tag, i) => (
                                <span key={i} className="px-2 py-1 bg-gray-900 rounded-lg text-[9px] font-bold text-gray-300">#{tag}</span>
                            ))}
                        </div>
                    </div>

                    {/* Thumbnail Concepts Section */}
                    <div className="mb-6 px-2 text-left">
                        <h4 className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-4 px-2">Thumbnail Concepts</h4>
                        <div className="space-y-3">
                            {results.thumbnailSuggestions.map((suggestion, i) => (
                                <div key={i} className="p-4 bg-gray-900/50 rounded-2xl border border-white/5 flex flex-col gap-3 group/thumb hover:border-indigo-500/30 transition-all">
                                    <p className="text-[11px] text-gray-400 font-medium leading-relaxed">{suggestion}</p>
                                    <button className="self-end px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all hover:bg-indigo-500 hover:text-white animate-subtle-bounce">
                                        Select
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="glass-card p-6 rounded-[2.5rem] border border-white/5">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4 flex items-center">
                <span className="mr-2">🔍</span> Trend Grounding
              </h3>
              <div className="space-y-2">
                {(results.groundingSources?.length ? results.groundingSources : chatSources.slice(0, 3)).map((source, i) => (
                  <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="block p-3 bg-gray-900 rounded-xl border border-white/5 hover:border-indigo-500/40 transition-all truncate text-[10px] font-black text-gray-400 group">
                    <span className="group-hover:text-indigo-300">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
        </div>

        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeedbackCard title="The Hook" content={results.feedback.hook} icon="🎯" onSeek={() => seekToMoment(results.moments.find(m => m.type === 'hook')?.time || 0.05)} />
          <FeedbackCard title="Visual Flow" content={results.feedback.pacing} icon="✨" onSeek={() => seekToMoment(results.moments.find(m => m.type === 'pacing')?.time || 0.3)} />
          <FeedbackCard title="Soundscape" content={results.feedback.sound} icon="🔊" onSeek={() => seekToMoment(results.moments.find(m => m.type === 'audio')?.time || 0.6)} />
        </div>

        <div className="lg:col-span-12 glass-card p-8 rounded-[2.5rem]">
           <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-center text-gray-500">Multidimensional Performance Analysis</h3>
           <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 900 }} />
                <RadarComponent name="Score" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.2} strokeWidth={3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const FeedbackCard = ({ title, content, icon, onSeek }: { title: string, content: string, icon: string, onSeek: () => void }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      onClick={onSeek}
      className="p-8 rounded-[2.5rem] glass-card border-white/5 hover:border-indigo-500/30 transition-all group cursor-pointer relative hover:scale-[1.02] duration-500"
    >
      <button 
        onClick={handleCopy} 
        className={`absolute top-6 right-6 p-2.5 rounded-xl border border-white/5 transition-all duration-300 hover:scale-110 active:scale-90 flex items-center justify-center ${copied ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-gray-900 text-gray-500 hover:text-white hover:bg-white/5'}`}
      >
        {copied ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="animate-in zoom-in duration-200">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        )}
      </button>
      <div className="flex items-center space-x-4 mb-6">
        <div className="w-14 h-14 rounded-2xl bg-gray-900 border border-white/5 flex items-center justify-center text-3xl group-hover:rotate-6 transition-transform shadow-inner">{icon}</div>
        <h4 className="font-black text-xs uppercase tracking-widest text-white">{title}</h4>
      </div>
      <p className="text-[13px] text-gray-400 leading-relaxed font-medium pr-6">{content}</p>
      <div className="mt-6 text-[9px] font-black uppercase tracking-widest text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
        Seek to segment <span className="ml-2">→</span>
      </div>
    </div>
  );
};

export default AnalysisDashboard;