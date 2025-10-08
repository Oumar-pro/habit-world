export interface Habit {
  id: string;
  title: string;
  description?: string;
  category: 'health' | 'productivity' | 'wellness' | 'fitness' | 'learning' | 'social';
  frequency: 'daily' | 'weekly';
  targetCount: number;
  currentStreak: number;
  longestStreak: number;
  completedDates: string[];
  createdAt: string;
  color: string;
  icon: string;
  level: number;
  xp: number;
}

export interface MoodEntry {
  id: string;
  date: string;
  mood: 'excellent' | 'good' | 'neutral' | 'bad' | 'terrible';
  note?: string;
  energy: number; // 1-5
  stress: number; // 1-5
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress: number;
  target: number;
  type: 'streak' | 'completion' | 'consistency' | 'milestone';
}

export interface UserStats {
  totalHabits: number;
  completedToday: number;
  currentLevel: number;
  totalXP: number;
  longestStreak: number;
  perfectDays: number;
  achievements: Achievement[];
}