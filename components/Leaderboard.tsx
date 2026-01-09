
import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, TrendingTopic } from '../types';

const INITIAL_TRENDING: TrendingTopic[] = [
  { id: '1', tag: 'AIGrowth', growth: '+240%', category: 'Tech', heat: 95 },
  { id: '2', tag: 'MicroVlogging', growth: '+180%', category: 'Lifestyle', heat: 88 },
  { id: '3', tag: 'CapCutHacks', growth: '+150%', category: 'Editing', heat: 82 },
  { id: '4', tag: 'ASMRCooking', growth: '+120%', category: 'Food', heat: 75 },
  { id: '5', tag: 'FitnessMotivation', growth: '+95%', category: 'Health', heat: 68 },
];

const mockLeaderboard: LeaderboardEntry[] = [
  { rank: 1, username: "CreatorX", avatar: "🔥", score: 98, videoTitle: "Insane Backflip Transition", trend: 'up', views: "1.2M" },
  { rank: 2, username: "ViralVibes", avatar: "✨", score: 95, videoTitle: "Morning Routine Aesthetic", trend: 'stable', views: "850K" },
  { rank: 3, username: "TrendSetter", avatar: "💎", score: 94, videoTitle: "Testing Viral Snacks", trend: 'up', views: "720K" },
  { rank: 4, username: "ShortsKing", avatar: "👑", score: 91, videoTitle: "Life Hack You Didn't Know", trend: 'down', views: "640K" },
  { rank: 5, username: "DigitalNomad", avatar: "🌍", score: 89, videoTitle: "Bali Hidden Gems", trend: 'up', views: "510K" },
  { rank: 6, username: "TechGuru", avatar: "💻", score: 87, videoTitle: "Setup Tour 2024", trend: 'stable', views: "430K" },
];

const LIVE_EVENTS = [
  "New analysis completed in Tokyo 🇯🇵",
  "CreatorX reached 1M views! 🔥",
  "Trending: #AIGrowth surging +15%",
  "New viral potential detected in London 🇬🇧",
  "Score update: ViralVibes climbed to #2",
  "Pro user 'TechG' just unlocked Elite Tier",
];

const Leaderboard: React.FC = () => {
  const [trending, setTrending] = useState<TrendingTopic[]>(INITIAL_TRENDING);
  const [eventIndex, setEventIndex] = useState(0);
  const [pulse, setPulse] = useState(false);

  // Simulate real-time data jitter
  useEffect(() => {
    const interval = setInterval(() => {
      setTrending(prev => prev.map(topic => ({
        ...topic,
        heat: Math.min(100, Math.max(10, topic.heat + (Math.random() > 0.5 ? 1 : -1)))
      })));
      setEventIndex(prev => (prev + 1) % LIVE_EVENTS.length);
      setPulse(true);
      setTimeout(() => setPulse(false), 500);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const topThree = mockLeaderboard.slice(0, 3);
  const others = mockLeaderboard.slice(3);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-12 pb-20">
      
      {/* Real-time Trending Section */}
      <section className="animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
              <h3 className="text-xl font-black uppercase tracking-widest text-white">Real-Time Social Pulse</h3>
            </div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest ml-5">Global Hashtag Performance & Velocity</p>
          </div>
          
          {/* Live Event Ticker */}
          <div className="bg-gray-900/80 border border-white/5 px-6 py-2.5 rounded-2xl flex items-center space-x-4 overflow-hidden min-w-[300px]">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest whitespace-nowrap">Live Feed:</span>
            <div key={eventIndex} className="text-sm font-bold text-gray-300 animate-in slide-in-from-bottom-2 duration-300">
              {LIVE_EVENTS[eventIndex]}
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {trending.map((topic) => (
            <div key={topic.id} className="glass-card p-6 rounded-[2.5rem] hover:border-indigo-500/50 transition-all group cursor-pointer overflow-hidden relative active:scale-95">
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
              
              <div className="flex justify-between items-start mb-3">
                <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{topic.category}</div>
                <div className={`text-[10px] font-bold ${pulse ? 'scale-110 text-white' : 'text-gray-600'} transition-all`}>
                  LIVE
                </div>
              </div>

              <div className="text-xl font-black text-white mb-4 group-hover:text-indigo-400 transition-colors">#{topic.tag}</div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg">{topic.growth}</span>
                  <span className="text-[10px] font-bold text-gray-500">{topic.heat}% Heat</span>
                </div>
                
                {/* Visual Heat Meter */}
                <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000 ease-in-out" 
                    style={{ width: `${topic.heat}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Podium Section */}
      <section className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
        <h3 className="text-center text-4xl font-black gradient-text mb-12">Weekly Elite</h3>
        <div className="flex flex-col md:flex-row items-end justify-center space-y-8 md:space-y-0 md:space-x-8">
          
          {/* Rank 2 */}
          <PodiumCard entry={topThree[1]} rank={2} height="h-64" color="bg-slate-400" icon="🥈" />
          
          {/* Rank 1 */}
          <PodiumCard entry={topThree[0]} rank={1} height="h-80" color="bg-yellow-400" icon="👑" isMain />
          
          {/* Rank 3 */}
          <PodiumCard entry={topThree[2]} rank={3} height="h-52" color="bg-orange-400" icon="🥉" />
          
        </div>
      </section>

      {/* Remaining Leaderboard */}
      <section className="glass-card rounded-[3rem] overflow-hidden border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
        <div className="p-8 border-b border-white/5 bg-gray-900/30 flex justify-between items-center">
          <h3 className="text-xl font-bold">Rising Creators</h3>
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Tracking 1,240 active creators</div>
        </div>
        <div className="p-4 space-y-2">
          {others.map((user) => (
            <div 
              key={user.rank} 
              className="flex items-center justify-between p-4 rounded-2xl transition-all hover:bg-white/5 group"
            >
              <div className="flex items-center space-x-6">
                <span className="w-6 text-center font-black text-gray-600 group-hover:text-gray-400 transition-colors">
                  {user.rank}
                </span>
                <div className="relative">
                  <div className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/5 group-hover:rotate-6 transition-transform">
                    {user.avatar}
                  </div>
                  {user.trend === 'up' && <div className="absolute -top-1 -right-1 text-[10px] animate-bounce">🔼</div>}
                </div>
                <div>
                  <h4 className="font-bold text-gray-100 group-hover:text-white transition-colors">{user.username}</h4>
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{user.videoTitle}</p>
                </div>
              </div>
              <div className="flex items-center space-x-12">
                <div className="hidden md:block text-right">
                  <div className="text-xs font-bold text-gray-400">{user.views}</div>
                  <div className="text-[8px] uppercase tracking-widest text-gray-600 font-bold">Estimated Reach</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-indigo-400 group-hover:scale-110 transition-transform">{user.score}</div>
                  <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Viral Score</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

const PodiumCard = ({ entry, rank, height, color, icon, isMain = false }: { entry: LeaderboardEntry, rank: number, height: string, color: string, icon: string, isMain?: boolean }) => (
  <div className={`relative flex flex-col items-center ${isMain ? 'z-10 scale-110' : 'z-0 opacity-80 hover:opacity-100 transition-opacity'}`}>
    <div className={`w-24 h-24 rounded-3xl mb-4 bg-gray-900 border-2 ${isMain ? 'border-yellow-400/50 shadow-[0_0_30px_rgba(250,204,21,0.2)]' : 'border-white/10'} flex items-center justify-center text-5xl relative group`}>
      <span className="group-hover:scale-125 transition-transform duration-500">{entry.avatar}</span>
      <div className={`absolute -top-4 -right-4 w-10 h-10 rounded-full ${color} text-black flex items-center justify-center font-black text-xl shadow-lg border-4 border-[#020617]`}>
        {icon}
      </div>
    </div>
    
    <div className="text-center mb-6">
      <div className="font-black text-white text-lg">{entry.username}</div>
      <div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">{entry.score} Score</div>
    </div>
    
    <div className={`${height} w-48 rounded-t-[2.5rem] glass-card flex flex-col items-center justify-center border-b-0 relative overflow-hidden`}>
      <div className={`absolute inset-0 ${color} opacity-5`}></div>
      <span className="text-6xl font-black text-white/5 absolute -bottom-4">{rank}</span>
      <div className="relative z-10 text-center p-4">
        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Reach</div>
        <div className="text-xl font-black text-white">{entry.views}</div>
      </div>
    </div>
  </div>
);

export default Leaderboard;
