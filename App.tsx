
import React, { useState, useMemo, useEffect } from 'react';
import VideoUploader from './components/VideoUploader';
import AnalysisDashboard from './components/AnalysisDashboard';
import Comparison from './components/Comparison';
import Leaderboard from './components/Leaderboard';
import SignIn from './components/SignIn';
import Pricing from './components/Pricing';
import LoadingScreen from './components/LoadingScreen';
import UserProfile from './components/UserProfile';
import { AnalysisResults, VideoEntry } from './types';
import { analyzeVideoFrames } from './services/geminiService';
import { ResponsiveContainer, Area, AreaChart } from 'recharts';
import { supabase } from './services/supabaseClient';

const App: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResults | null>(null);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [activeThumbnail, setActiveThumbnail] = useState<string | null>(null);
  const [history, setHistory] = useState<VideoEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'history' | 'comparison' | 'leaderboard' | 'pricing' | 'profile'>('upload');
  const [dbError, setDbError] = useState<string | null>(null);
  
  const [historyFilter, setHistoryFilter] = useState<string>('All');
  const [historySort, setHistorySort] = useState<'newest' | 'oldest' | 'score'>('newest');

  const [user, setUser] = useState<any>(null);
  const [showSignIn, setShowSignIn] = useState(false);

  const stringifyError = (err: any): string => {
    if (!err) return 'Unknown error';
    if (typeof err === 'string') return err;
    if (err.message) return err.message;
    if (err.error_description) return err.error_description;
    try {
      const stringified = JSON.stringify(err);
      return stringified === '{}' ? 'Check console for object details' : stringified;
    } catch {
      return 'Unserializable error object';
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        setHistory([]);
        setAnalysisResults(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }

    const fetchHistory = async () => {
      try {
        setDbError(null);
        const { data, error } = await supabase
          .from('analyses')
          .select('*')
          .eq('user_id', user.id)
          .order('timestamp', { ascending: false });

        if (error) {
          const errMsg = error.message || "";
          if (error.code === 'PGRST116' || errMsg.toLowerCase().includes('analyses') || errMsg.toLowerCase().includes('not found')) {
            setDbError('DATABASE_TABLE_MISSING');
          } else {
            setDbError(stringifyError(error));
          }
          console.error('Database sync issue:', error);
          return;
        }

        if (data) {
          const mappedHistory: VideoEntry[] = data.map(item => ({
            id: item.id,
            fileName: item.file_name || 'Untitled Clip',
            timestamp: typeof item.timestamp === 'string' 
              ? new Date(item.timestamp).getTime() 
              : (item.timestamp || Date.now()),
            thumbnail: item.thumbnail || '',
            results: item.results as AnalysisResults
          }));
          setHistory(mappedHistory);
        }
      } catch (e: any) {
        setDbError(stringifyError(e));
      }
    };

    fetchHistory();
  }, [user]);

  const handleAnalysisStart = () => {
    setIsAnalyzing(true);
    setAnalysisResults(null);
    setActiveVideoUrl(null);
    setActiveThumbnail(null);
    setActiveTab('upload');
  };

  const handleAnalysisComplete = async (frames: string[], fileName: string, videoUrl: string) => {
    try {
      const results = await analyzeVideoFrames(frames, fileName);
      setAnalysisResults(results);
      setActiveVideoUrl(videoUrl);
      setActiveThumbnail(frames[0]);
      
      if (user) {
        const newEntryData = {
          user_id: user.id,
          file_name: fileName,
          timestamp: new Date().toISOString(),
          thumbnail: frames[0],
          results: results
        };

        const { data, error } = await supabase
          .from('analyses')
          .insert([newEntryData])
          .select();

        if (error) {
          console.error('Auto-save failed:', stringifyError(error));
        } else if (data && data[0]) {
          const newEntry: VideoEntry = {
            id: data[0].id,
            fileName: data[0].file_name,
            timestamp: new Date(data[0].timestamp).getTime(),
            thumbnail: data[0].thumbnail,
            results: data[0].results as AnalysisResults
          };
          setHistory(prev => [newEntry, ...prev]);
        }
      }
    } catch (err: any) {
      console.error("Analysis Error:", stringifyError(err));
      alert("Something went wrong with the AI analysis. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteAnalysis = async (id: string) => {
    if (!confirm("Are you sure you want to remove this analysis from your studio history?")) return;
    
    try {
      const { error } = await supabase
        .from('analyses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      alert("Failed to delete analysis: " + stringifyError(err));
    }
  };

  const handleSignIn = (newUser: any) => {
    setUser(newUser);
    setShowSignIn(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setHistory([]);
    setDbError(null);
    handleReset();
  };

  const handleReset = () => {
    setAnalysisResults(null);
    setActiveVideoUrl(null);
    setActiveThumbnail(null);
    setActiveTab('upload');
  };

  const filteredAndSortedHistory = useMemo(() => {
    let result = [...history];
    if (historyFilter !== 'All') {
      result = result.filter(item => item.results?.viralCategory === historyFilter);
    }
    result.sort((a, b) => {
      if (historySort === 'newest') return b.timestamp - a.timestamp;
      if (historySort === 'oldest') return a.timestamp - b.timestamp;
      if (historySort === 'score') return (b.results?.overallScore || 0) - (a.results?.overallScore || 0);
      return 0;
    });
    return result;
  }, [history, historyFilter, historySort]);

  const chartData = useMemo(() => {
    return [...history]
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((item, idx) => ({
        index: idx + 1,
        score: item.results?.overallScore || 0,
        date: new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
        name: item.fileName
      }));
  }, [history]);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    history.forEach(item => {
      if (item.results?.viralCategory) cats.add(item.results.viralCategory);
    });
    return ['All', ...Array.from(cats)];
  }, [history]);

  const renderContent = () => {
    if (isAnalyzing) {
      return (
        <div className="space-y-12">
          <LoadingScreen />
          <div className="opacity-20 pointer-events-none grayscale blur-sm">
            <AnalysisDashboard isLoading={true} onReset={handleReset} />
          </div>
        </div>
      );
    }

    if (activeTab === 'profile' && user) {
      return (
        <UserProfile 
          user={user} 
          history={history} 
          onLogout={handleLogout} 
          onNavigateToHistory={() => setActiveTab('history')} 
          onDeleteAnalysis={handleDeleteAnalysis}
        />
      );
    }

    if (activeTab === 'pricing') {
      return <Pricing />;
    }

    // Fix: Redundant tab comparisons were narrowed incorrectly. 
    // Simplified the check to only include tabs where results should be overlaid ('upload' or 'comparison').
    if (analysisResults && (activeTab === 'upload' || activeTab === 'comparison')) {
      return (
        <div className="animate-in fade-in zoom-in-95 duration-500">
          <div className="flex justify-center space-x-2 mb-10">
            <button onClick={() => setActiveTab('upload')} className={`px-8 py-3 rounded-2xl text-sm font-bold transition-all shadow-lg ${activeTab === 'upload' ? 'gradient-bg text-white shadow-indigo-500/30' : 'bg-gray-800/50 text-gray-400 hover:text-white'}`}>Performance Studio</button>
            <button onClick={() => setActiveTab('comparison')} className={`px-8 py-3 rounded-2xl text-sm font-bold transition-all shadow-lg ${activeTab === 'comparison' ? 'gradient-bg text-white shadow-indigo-500/30' : 'bg-gray-800/50 text-gray-400 hover:text-white'}`}>Social Comparison</button>
          </div>
          {activeTab === 'upload' && <AnalysisDashboard results={analysisResults} videoUrl={activeVideoUrl} thumbnail={activeThumbnail} onReset={handleReset} />}
          {activeTab === 'comparison' && <Comparison results={analysisResults} />}
        </div>
      );
    }

    switch (activeTab) {
      case 'history':
        if (!user) {
          return (
            <div className="max-w-7xl mx-auto px-4 py-8">
              <div className="glass-card p-24 rounded-[3rem] text-center border-dashed border-2 border-white/5">
                <div className="text-6xl mb-6">🔒</div>
                <h3 className="text-2xl font-bold mb-2 text-white">Login Required</h3>
                <p className="text-gray-500 max-w-xs mx-auto mb-8 font-medium">Sign in to sync your viral analyses across devices.</p>
                <button onClick={() => setShowSignIn(true)} className="gradient-bg text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-500/20 active:scale-95 transition-all">Sign In Now</button>
              </div>
            </div>
          );
        }

        if (dbError === 'DATABASE_TABLE_MISSING') {
          return (
            <div className="max-w-4xl mx-auto px-4 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="glass-card p-12 rounded-[3rem] border-amber-500/30 bg-amber-500/5">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center text-2xl">⚠️</div>
                  <h2 className="text-2xl font-black text-white">Database Setup Required</h2>
                </div>
                <p className="text-gray-400 mb-8 leading-relaxed">The <code className="bg-gray-800 px-2 py-1 rounded text-amber-400">analyses</code> table was not found in your Supabase project. To enable history tracking, run the following SQL in your Supabase SQL Editor:</p>
                <pre className="bg-black/50 p-6 rounded-2xl border border-white/5 text-xs text-indigo-300 font-mono overflow-x-auto mb-8">
{`create table analyses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  file_name text,
  timestamp timestamptz default now(),
  thumbnail text,
  results jsonb,
  created_at timestamptz default now()
);

alter table analyses enable row level security;

create policy "Users can view their own analyses" on analyses
  for select using (auth.uid() = user_id);

create policy "Users can insert their own analyses" on analyses
  for insert with check (auth.uid() = user_id);`}
                </pre>
                <button onClick={() => window.location.reload()} className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all border border-white/10">I've added the table, Refresh Page</button>
              </div>
            </div>
          );
        }

        return (
          <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-8">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                  <div>
                    <h2 className="text-4xl font-black text-white">Your Studio</h2>
                    <p className="text-gray-400 font-medium">Cloud sync active for {user.email}</p>
                  </div>
                  <button onClick={handleReset} className="bg-indigo-500 hover:bg-indigo-400 px-8 py-4 rounded-2xl font-bold transition-all text-sm shadow-xl shadow-indigo-500/20 active:scale-95">
                    + New Analysis
                  </button>
               </div>
               {history.length === 0 ? (
                  <div className="glass-card p-24 rounded-[3rem] text-center border-dashed border-2 border-white/5">
                    <div className="text-6xl mb-6">🎬</div>
                    <h3 className="text-2xl font-bold mb-2 text-white">No history yet</h3>
                    <p className="text-gray-500 max-w-xs mx-auto mb-8 font-medium">Start uploading clips to build your viral portfolio.</p>
                  </div>
               ) : (
                 <>
                  <div className="glass-card p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden bg-gray-900/20 h-64">
                     <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-2">
                     {categories.map(cat => (
                       <button key={cat} onClick={() => setHistoryFilter(cat)} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${historyFilter === cat ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-500 hover:text-gray-300'}`}>{cat}</button>
                     ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredAndSortedHistory.map(item => (
                      <div key={item.id} className="glass-card group overflow-hidden rounded-[2.5rem] hover:ring-2 hover:ring-indigo-500/50 transition-all cursor-pointer relative" onClick={() => { setAnalysisResults(item.results); setActiveTab('upload'); setActiveThumbnail(item.thumbnail); }}>
                        <img src={item.thumbnail} className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-500" alt={item.fileName} />
                        <div className="p-8">
                          <h4 className="font-bold text-lg truncate text-gray-100">{item.fileName}</h4>
                          <div className="flex justify-between items-center mt-4 text-xs font-black uppercase tracking-widest text-indigo-400">
                            <span>{item.results?.overallScore || 0}% Score</span>
                            <span>{item.results?.viralCategory || 'General'}</span>
                          </div>
                          <div className="mt-4 flex justify-end">
                            <button onClick={(e) => { e.stopPropagation(); handleDeleteAnalysis(item.id); }} className="p-2 text-red-500/50 hover:text-red-500 transition-colors">
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                 </>
               )}
            </div>
          </div>
        );
      case 'leaderboard': return <Leaderboard />;
      default:
        return (
          <div className="animate-in slide-in-from-bottom-8 duration-700">
            <VideoUploader onAnalysisStart={handleAnalysisStart} onAnalysisComplete={handleAnalysisComplete} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-7xl mx-auto px-4">
              <FeatureCard icon="🚀" title="Viral DNA Engine" desc="Dissect the engagement patterns hidden within your content's visuals." />
              <FeatureCard icon="📊" title="Growth Dynamics" desc="Visual breakdown of your strengths vs industry benchmarks." />
              <FeatureCard icon="💎" title="Studio Strategy" desc="Actionable creative coaching for lighting, hooks, and editing." />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#020617] text-white selection:bg-indigo-500/30">
      {/* Global Error Banner */}
      {dbError && dbError !== 'DATABASE_TABLE_MISSING' && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-8 py-2 flex items-center justify-between sticky top-0 z-[110] backdrop-blur-md">
           <p className="text-[10px] font-black uppercase tracking-widest text-red-400">
             ⚠️ Cloud Synchronization Error: {dbError}
           </p>
           <button onClick={() => setDbError(null)} className="text-red-400 hover:text-white transition-colors">
             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
           </button>
        </div>
      )}

      <nav className={`sticky ${dbError ? 'top-8' : 'top-0'} z-[100] bg-[#020617]/80 backdrop-blur-xl border-b border-white/5 px-8 py-5 flex justify-between items-center transition-all duration-300`}>
        <div className="flex items-center space-x-3 cursor-pointer group" onClick={handleReset}>
          <div className="w-11 h-11 gradient-bg rounded-2xl flex items-center justify-center font-black text-white text-2xl shadow-lg shadow-indigo-500/20 group-hover:rotate-6 transition-transform">V</div>
          <span className="text-2xl font-black tracking-tighter text-white">ViralVibe<span className="text-indigo-400">AI</span></span>
        </div>
        <div className="hidden lg:flex items-center space-x-1 bg-gray-900/50 p-1.5 rounded-2xl border border-white/5">
          <NavBtn active={activeTab === 'upload' && !analysisResults} onClick={handleReset} label="Studio" />
          <NavBtn active={activeTab === 'history'} onClick={() => setActiveTab('history')} label="My Clips" />
          <NavBtn active={activeTab === 'leaderboard'} onClick={() => setActiveTab('leaderboard')} label="Pulse" />
          <NavBtn active={activeTab === 'pricing'} onClick={() => setActiveTab('pricing')} label="Pro" />
        </div>
        <div className="flex items-center space-x-4">
          {!user ? (
            <button onClick={() => setShowSignIn(true)} className="bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-xs font-black hover:bg-indigo-400 transition-all shadow-xl uppercase tracking-widest shadow-indigo-500/20">Sign In</button>
          ) : (
            <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => setActiveTab('profile')}>
              <div className="hidden sm:block text-right">
                <p className="text-[10px] font-black uppercase text-gray-500 group-hover:text-indigo-400 transition-colors">Pro Profile</p>
                <p className="text-xs font-bold truncate max-w-[120px]">{user.user_metadata?.display_name || user.email}</p>
              </div>
              <div className="w-9 h-9 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30 text-indigo-400 font-black text-sm group-hover:scale-110 transition-all shadow-lg group-hover:shadow-indigo-500/20">
                {(user.user_metadata?.display_name?.[0] || user.email?.[0]).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </nav>
      {showSignIn && <SignIn onSignIn={handleSignIn} onClose={() => setShowSignIn(false)} />}
      <main className="container mx-auto mt-12 px-4">{renderContent()}</main>
    </div>
  );
};

const NavBtn = ({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) => (
  <button onClick={onClick} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${active ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}>{label}</button>
);

const FeatureCard = ({ icon, title, desc }: { icon: string, title: string, desc: string }) => (
  <div className="p-8 rounded-[3rem] border border-white/5 bg-gray-900/40 hover:bg-gray-800/60 transition-all group hover:scale-[1.02] duration-500">
    <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform shadow-inner">{icon}</div>
    <h3 className="text-xl font-black mb-3 text-white">{title}</h3>
    <p className="text-sm text-gray-400 leading-relaxed font-medium">{desc}</p>
  </div>
);

export default App;
