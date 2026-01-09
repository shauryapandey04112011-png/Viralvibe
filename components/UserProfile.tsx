import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { VideoEntry } from '../types';
import { getQuickTip, askStrategist } from '../services/geminiService';

interface UserProfileProps {
  user: any;
  history: VideoEntry[];
  onLogout: () => void;
  onNavigateToHistory: () => void;
  onDeleteAnalysis: (id: string) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, history, onLogout, onNavigateToHistory, onDeleteAnalysis }) => {
  const [displayName, setDisplayName] = useState(user?.user_metadata?.display_name || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [quickTip, setQuickTip] = useState<string | null>(null);
  const [isTipLoading, setIsTipLoading] = useState(false);
  
  // Strategy Audit State
  const [strategyRoadmap, setStrategyRoadmap] = useState<string | null>(null);
  const [isAuditLoading, setIsAuditLoading] = useState(false);

  const stats = useMemo(() => {
    if (history.length === 0) return { avgScore: 0, total: 0, topCat: 'None', xp: 0, level: 1, nextLevelXp: 100 };
    const total = history.length;
    const avgScore = Math.round(history.reduce((acc, curr) => acc + (curr.results?.overallScore || 0), 0) / total);
    
    const catCount: Record<string, number> = {};
    history.forEach(h => {
      const cat = h.results?.viralCategory || 'General';
      catCount[cat] = (catCount[cat] || 0) + 1;
    });
    const sortedCats = Object.entries(catCount).sort((a, b) => b[1] - a[1]);
    const topCat = sortedCats.length > 0 ? sortedCats[0][0] : 'None';

    const totalXp = (total * 25) + history.reduce((acc, curr) => acc + (curr.results?.overallScore > 85 ? 15 : 0), 0);
    const level = Math.floor(totalXp / 100) + 1;
    const currentLevelXp = totalXp % 100;

    return { avgScore, total, topCat, xp: currentLevelXp, level, nextLevelXp: 100 };
  }, [history]);

  useEffect(() => {
    if (history.length > 0 && !quickTip && !isTipLoading) {
      handleGetQuickTip();
    }
  }, [history]);

  const handleGetQuickTip = async () => {
    setIsTipLoading(true);
    try {
      const tip = await getQuickTip({ 
        total: stats.total, 
        avgScore: stats.avgScore, 
        topCat: stats.topCat 
      });
      setQuickTip(tip || "Analyze more content to unlock personalized growth tips.");
    } catch (e) {
      setQuickTip("Consistency is the engine of virality. Keep creating!");
    } finally {
      setIsTipLoading(false);
    }
  };

  const handleDeepAudit = async () => {
    setIsAuditLoading(true);
    setStrategyRoadmap(null);
    try {
      const prompt = `Perform a Deep Strategy Audit for my creator profile. 
      I have ${stats.total} videos with an average viral score of ${stats.avgScore}%. 
      My primary niche is ${stats.topCat}. 
      Based on current trends, provide a 3-step growth roadmap to reach the next tier.`;
      
      const response = await askStrategist(prompt, []);
      setStrategyRoadmap(response.text || "Strategy engine timeout. Try again later.");
    } catch (e) {
      setStrategyRoadmap("Could not generate strategy at this time.");
    } finally {
      setIsAuditLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateMsg(null);

    try {
      const { error } = await supabase.auth.updateUser({
        data: { display_name: displayName }
      });

      if (error) {
        setUpdateMsg({ text: error.message, type: 'error' });
      } else {
        setUpdateMsg({ text: 'Profile updated successfully!', type: 'success' });
        setTimeout(() => setUpdateMsg(null), 3000);
      }
    } catch (err: any) {
      setUpdateMsg({ text: err.message || 'Update failed', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const getTierName = (level: number) => {
    if (level < 2) return 'Emerging Creator';
    if (level < 5) return 'Rising Star';
    if (level < 10) return 'Content Master';
    return 'Viral Sensation';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-32">
      {/* Top Section: Profile Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <div className="lg:col-span-2 relative glass-card rounded-[3.5rem] p-10 md:p-14 overflow-hidden border-white/10 group bg-gradient-to-br from-[#0f172a] to-[#020617]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[120px] -mr-48 -mt-48 rounded-full group-hover:bg-indigo-600/20 transition-all duration-1000"></div>
          <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
            <div className="relative">
              <div className="w-36 h-36 md:w-48 md:h-48 gradient-bg rounded-[3rem] flex items-center justify-center text-6xl md:text-8xl text-white font-black shadow-2xl shadow-indigo-500/40 transform hover:rotate-2 transition-transform duration-500">
                {displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-3 rounded-2xl border-4 border-[#020617] text-white shadow-xl">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
              </div>
            </div>
            <div className="text-center md:text-left flex-1">
              <div className="inline-flex items-center px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                 <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse mr-2"></div>
                 <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{getTierName(stats.level)}</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-4">{displayName || 'Viral Creator'}</h1>
              <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-[11px]">Cloud Verified: <span className="text-gray-300 font-mono">{user.email}</span></p>
            </div>
          </div>
        </div>

        {/* Level Card */}
        <div className="glass-card rounded-[3.5rem] p-10 border-white/10 flex flex-col justify-center relative overflow-hidden bg-gray-900/40">
           <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.05] font-black pointer-events-none">Lvl {stats.level}</div>
           <p className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">Studio Experience</p>
           <h3 className="text-4xl font-black text-white mb-6">Level {stats.level}</h3>
           <div className="space-y-4">
             <div className="flex justify-between items-end px-1">
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Progress to Lvl {stats.level + 1}</span>
               <span className="text-sm font-black text-indigo-400">{stats.xp}/{stats.nextLevelXp} XP</span>
             </div>
             <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden p-1 border border-white/5">
                <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(stats.xp / stats.nextLevelXp) * 100}%` }}></div>
             </div>
           </div>
        </div>
      </div>

      {/* AI Quick Coach Section */}
      <div className="mb-12 glass-card rounded-[3rem] p-8 bg-indigo-500/5 border-indigo-500/10 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-full bg-indigo-500/5 -skew-x-12"></div>
        <div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center text-3xl shadow-xl shadow-indigo-500/20 z-10">⚡</div>
        <div className="flex-1 z-10 text-center md:text-left">
          <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">AI Quick Coach (Low Latency)</h4>
          <p className="text-lg font-bold text-white leading-tight">
            {isTipLoading ? "AI is analyzing your stats..." : `"${quickTip}"`}
          </p>
        </div>
        <button onClick={handleGetQuickTip} disabled={isTipLoading} className="px-6 py-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all z-10">Refresh Tip</button>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <StatWidget label="Analyses" value={stats.total} icon="🎬" description="Studio usage total." />
        <StatWidget label="Avg Velocity" value={`${stats.avgScore}%`} icon="🔥" description="Mean content potential." progress={stats.avgScore} />
        <StatWidget label="Dominant Niche" value={stats.topCat} icon="💎" description="Your strongest category." />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Settings & Roadmap */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card rounded-[3.5rem] p-10 border-white/10 bg-[#0f172a]/50">
            <h3 className="text-2xl font-black text-white mb-8 flex items-center"><span className="mr-4 text-indigo-500">⚙️</span> Account</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-3">
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest ml-2">Public Name</label>
                <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Creator name..." className="w-full bg-[#020617] border border-white/5 rounded-3xl px-6 py-5 text-white text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder-gray-700 shadow-inner" />
              </div>
              {updateMsg && <div className={`p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center animate-in slide-in-from-top-2 ${updateMsg.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>{updateMsg.text}</div>}
              <div className="pt-4 space-y-3">
                <button type="submit" disabled={isUpdating} className="w-full py-5 gradient-bg text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center">{isUpdating ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Update Profile'}</button>
                <button type="button" onClick={onLogout} className="w-full py-5 bg-red-500/5 border border-red-500/10 text-red-500/70 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-red-500 hover:text-white transition-all">Logout</button>
              </div>
            </form>
          </div>

          {/* AI Strategy Roadmap */}
          <div className="glass-card rounded-[3.5rem] p-10 border-white/10 bg-indigo-900/10 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 text-5xl opacity-5">🧠</div>
             <h3 className="text-xl font-black text-white mb-4">AI Content Roadmap</h3>
             <p className="text-xs text-gray-400 mb-6">Use advanced AI with deep-thinking analysis to generate a 30-day viral roadmap.</p>
             {strategyRoadmap ? (
               <div className="bg-black/40 p-6 rounded-3xl border border-white/5 text-[13px] text-gray-300 leading-relaxed max-h-[400px] overflow-y-auto no-scrollbar mb-6">
                 {strategyRoadmap}
               </div>
             ) : null}
             <button onClick={handleDeepAudit} disabled={isAuditLoading} className="w-full py-4 bg-indigo-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-400 transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50">
               {isAuditLoading ? "Thinking... (This takes 10-15s)" : "Generate Deep Roadmap"}
             </button>
          </div>
        </div>

        {/* Activity Spotlight */}
        <div className="lg:col-span-3 glass-card rounded-[3.5rem] p-10 border-white/10 bg-gray-900/10">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-2xl font-black text-white flex items-center"><span className="mr-4 text-emerald-400">⚡</span> Activity Timeline</h3>
            <button onClick={onNavigateToHistory} className="px-6 py-2 rounded-2xl bg-white/5 border border-white/5 text-[10px] font-black text-indigo-400 hover:bg-indigo-500 hover:text-white uppercase tracking-widest transition-all">Archive</button>
          </div>
          <div className="space-y-5">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center opacity-30"><p className="text-[10px] font-black uppercase tracking-widest">No History</p></div>
            ) : (
              history.slice(0, 6).map(item => (
                <div key={item.id} className="flex items-center justify-between p-6 bg-[#020617]/40 rounded-[2.5rem] border border-white/5 hover:border-indigo-500/40 transition-all group cursor-pointer shadow-sm relative">
                  <div className="flex items-center space-x-6">
                    <img src={item.thumbnail} className="w-16 h-16 rounded-[1.5rem] object-cover shadow-2xl group-hover:scale-105 transition-transform" alt="" />
                    <div>
                      <h4 className="font-bold text-base text-gray-100 group-hover:text-white transition-colors">{item.fileName}</h4>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {item.results?.viralCategory}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <div className="text-2xl font-black text-indigo-400">{item.results?.overallScore}%</div>
                      <div className="text-[9px] text-gray-600 font-black uppercase tracking-widest">Score</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); onDeleteAnalysis(item.id); }} className="p-3 bg-red-500/10 text-red-400 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatWidget = ({ label, value, icon, description, progress }: { label: string, value: string | number, icon: string, description: string, progress?: number }) => (
  <div className="glass-card p-10 rounded-[3rem] border-white/10 relative group hover:scale-[1.02] transition-all duration-500 bg-[#0f172a]/40 overflow-hidden">
    <div className="absolute top-0 right-0 p-8 text-6xl opacity-[0.03] transform translate-x-4 -translate-y-4">{icon}</div>
    <div className="relative z-10">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-2xl">{icon}</div>
        <p className="text-[11px] font-black text-gray-500 uppercase tracking-[0.2em]">{label}</p>
      </div>
      <p className="text-5xl font-black text-white tracking-tighter mb-4">{value}</p>
      {progress !== undefined && (
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-6"><div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-1000 ease-out" style={{ width: `${progress}%` }}></div></div>
      )}
      <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest leading-relaxed">{description}</p>
    </div>
  </div>
);

export default UserProfile;