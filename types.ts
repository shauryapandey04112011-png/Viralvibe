export interface AnalysisMoment {
  time: number; // 0 to 1 representing percentage of video duration
  label: string;
  type: 'hook' | 'pacing' | 'audio' | 'visual' | 'peak';
  description: string;
}

export interface AnalysisResults {
  overallScore: number;
  factors: {
    engagement: number;
    creativity: number;
    emotion: number;
    editing: number;
    retention: number;
  };
  feedback: {
    hook: string;
    pacing: string;
    thumbnail: string;
    lighting: string;
    sound: string;
  };
  moments: AnalysisMoment[];
  viralCategory: string;
  suggestedHashtags: string[];
  thumbnailSuggestions: string[];
  groundingSources?: { title: string; uri: string }[];
}

export interface VideoEntry {
  id: string;
  fileName: string;
  timestamp: number;
  thumbnail: string;
  results: AnalysisResults;
}

export interface LeaderboardEntry {
  username: string;
  avatar: string;
  score: number;
  videoTitle: string;
  rank: number;
  trend?: 'up' | 'down' | 'stable';
  views?: string;
}

export interface TrendingTopic {
  id: string;
  tag: string;
  growth: string;
  category: string;
  heat: number; // 1-100
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  thinking?: string;
}