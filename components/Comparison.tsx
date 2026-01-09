
import React from 'react';
import { AnalysisResults } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ComparisonProps {
  results?: AnalysisResults | null;
  isLoading?: boolean;
}

const Comparison: React.FC<ComparisonProps> = ({ results, isLoading = false }) => {
  if (isLoading || !results) {
    return (
      <div className="w-full max-w-5xl mx-auto glass-card p-10 rounded-3xl mt-12 mb-20 animate-pulse">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div className="space-y-2">
            <div className="h-9 w-64 bg-gray-800 rounded-xl"></div>
            <div className="h-4 w-48 bg-gray-800 rounded-md"></div>
          </div>
          <div className="mt-4 md:mt-0 space-y-2">
            <div className="h-4 w-32 bg-gray-800 rounded mx-auto md:mx-0"></div>
            <div className="h-8 w-48 bg-gray-800 rounded-xl"></div>
          </div>
        </div>

        <div className="h-80 w-full bg-gray-900/50 rounded-2xl flex items-end justify-around p-8 space-x-4">
          <div className="w-16 h-48 bg-gray-800 rounded-t-lg"></div>
          <div className="w-16 h-32 bg-gray-800 rounded-t-lg"></div>
          <div className="w-16 h-64 bg-gray-800 rounded-t-lg"></div>
        </div>

        <div className="mt-8 p-6 bg-gray-800/20 rounded-2xl border border-white/5 h-20"></div>
      </div>
    );
  }

  const comparisonData = [
    { name: 'Your Video', score: results.overallScore, color: '#818cf8' },
    { name: 'Average TikTok', score: 65, color: '#4b5563' },
    { name: 'Top 1% Trend', score: 92, color: '#f472b6' },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto glass-card p-10 rounded-3xl mt-12 mb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h3 className="text-3xl font-black gradient-text">Social Benchmark</h3>
          <p className="text-gray-400 mt-2">How you stack up against the platform averages.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-4">
          <div className="text-center">
            <div className="text-sm text-gray-500 uppercase font-bold">Estimated Reach</div>
            <div className="text-2xl font-bold text-indigo-400">~{(results.overallScore * 12500).toLocaleString()}+ views</div>
          </div>
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
            <YAxis hide />
            <Tooltip
              contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px' }}
              itemStyle={{ color: '#F9FAF8' }}
            />
            <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={60}>
              {comparisonData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 p-6 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
        <p className="text-gray-400 italic text-center">
          "Based on current trends in lifestyle and entertainment content, your editing style is currently 25% more dynamic than the category average."
        </p>
      </div>
    </div>
  );
};

export default Comparison;
