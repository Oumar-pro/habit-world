import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Habit, MoodEntry, UserStats } from '@/types/habit';

const STORAGE_KEYS = {
  HABITS: 'habitworld_habits',
  MOODS: 'habitworld_moods',
  STATS: 'habitworld_stats',
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const getTodayString = () => new Date().toISOString().split('T')[0];

const calculateLevel = (xp: number) => Math.floor(xp / 100) + 1;

const calculateXPForNextLevel = (currentXP: number) => {
  const currentLevel = calculateLevel(currentXP);
  return currentLevel * 100 - currentXP;
};

export const [HabitProvider, useHabits] = createContextHook(() => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from storage
  useEffect(() => {
    const loadData = async () => {
      try {
        const [habitsData, moodsData] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.HABITS),
          AsyncStorage.getItem(STORAGE_KEYS.MOODS),
        ]);

        if (habitsData) {
          setHabits(JSON.parse(habitsData));
        }
        if (moodsData) {
          setMoods(JSON.parse(moodsData));
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Save habits to storage
  const saveHabits = async (newHabits: Habit[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(newHabits));
      setHabits(newHabits);
    } catch (error) {
      console.error('Error saving habits:', error);
    }
  };

  // Save moods to storage
  const saveMoods = async (newMoods: MoodEntry[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.MOODS, JSON.stringify(newMoods));
      setMoods(newMoods);
    } catch (error) {
      console.error('Error saving moods:', error);
    }
  };

  // Add new habit
  const addHabit = useCallback((habitData: Omit<Habit, 'id' | 'currentStreak' | 'longestStreak' | 'completedDates' | 'createdAt' | 'level' | 'xp'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: generateId(),
      currentStreak: 0,
      longestStreak: 0,
      completedDates: [],
      createdAt: new Date().toISOString(),
      level: 1,
      xp: 0,
    };
    
    const updatedHabits = [...habits, newHabit];
    saveHabits(updatedHabits);
  }, [habits]);

  // Update habit
  const updateHabit = useCallback((habitId: string, habitData: Partial<Omit<Habit, 'id' | 'currentStreak' | 'longestStreak' | 'completedDates' | 'createdAt' | 'level' | 'xp'>>) => {
    const updatedHabits = habits.map(habit => 
      habit.id === habitId ? { ...habit, ...habitData } : habit
    );
    saveHabits(updatedHabits);
  }, [habits]);

  // Delete habit
  const deleteHabit = useCallback((habitId: string) => {
    const updatedHabits = habits.filter(habit => habit.id !== habitId);
    saveHabits(updatedHabits);
  }, [habits]);

  // Complete habit for today
  const completeHabit = useCallback((habitId: string) => {
    const today = getTodayString();
    const updatedHabits = habits.map(habit => {
      if (habit.id === habitId && !habit.completedDates.includes(today)) {
        const newCompletedDates = [...habit.completedDates, today];
        const newXP = habit.xp + 10;
        const newLevel = calculateLevel(newXP);
        
        // Calculate streak
        const sortedDates = newCompletedDates.sort();
        let currentStreak = 1;
        
        for (let i = sortedDates.length - 2; i >= 0; i--) {
          const currentDate = new Date(sortedDates[i + 1]);
          const prevDate = new Date(sortedDates[i]);
          const diffTime = currentDate.getTime() - prevDate.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            currentStreak++;
          } else {
            break;
          }
        }

        return {
          ...habit,
          completedDates: newCompletedDates,
          currentStreak,
          longestStreak: Math.max(habit.longestStreak, currentStreak),
          xp: newXP,
          level: newLevel,
        };
      }
      return habit;
    });
    
    saveHabits(updatedHabits);
  }, [habits]);

  // Uncomplete habit for today
  const uncompleteHabit = useCallback((habitId: string) => {
    const today = getTodayString();
    const updatedHabits = habits.map(habit => {
      if (habit.id === habitId && habit.completedDates.includes(today)) {
        const newCompletedDates = habit.completedDates.filter(date => date !== today);
        const newXP = Math.max(0, habit.xp - 10);
        const newLevel = calculateLevel(newXP);
        
        return {
          ...habit,
          completedDates: newCompletedDates,
          xp: newXP,
          level: newLevel,
        };
      }
      return habit;
    });
    
    saveHabits(updatedHabits);
  }, [habits]);

  // Add mood entry
  const addMoodEntry = useCallback((moodData: Omit<MoodEntry, 'id'>) => {
    const newMood: MoodEntry = {
      ...moodData,
      id: generateId(),
    };
    
    const updatedMoods = moods.filter(mood => mood.date !== moodData.date);
    updatedMoods.push(newMood);
    saveMoods(updatedMoods);
  }, [moods]);

  // Get today's mood
  const todaysMood = useMemo(() => {
    const today = getTodayString();
    return moods.find(mood => mood.date === today);
  }, [moods]);

  // Get habits completed today
  const habitsCompletedToday = useMemo(() => {
    const today = getTodayString();
    return habits.filter(habit => habit.completedDates.includes(today));
  }, [habits]);

  // Calculate user stats
  const userStats = useMemo((): UserStats => {
    const totalXP = habits.reduce((sum, habit) => sum + habit.xp, 0);
    const currentLevel = calculateLevel(totalXP);
    const longestStreak = Math.max(...habits.map(h => h.longestStreak), 0);
    
    // Calculate perfect days (days where all habits were completed)
    const allDates = new Set<string>();
    habits.forEach(habit => {
      habit.completedDates.forEach(date => allDates.add(date));
    });
    
    let perfectDays = 0;
    allDates.forEach(date => {
      const habitsOnDate = habits.filter(h => new Date(h.createdAt).toISOString().split('T')[0] <= date);
      const completedOnDate = habitsOnDate.filter(h => h.completedDates.includes(date));
      if (habitsOnDate.length > 0 && habitsOnDate.length === completedOnDate.length) {
        perfectDays++;
      }
    });

    return {
      totalHabits: habits.length,
      completedToday: habitsCompletedToday.length,
      currentLevel,
      totalXP,
      longestStreak,
      perfectDays,
      achievements: [], // TODO: Implement achievements
    };
  }, [habits, habitsCompletedToday]);

  const calculateXPForNextLevelMemo = useCallback((xp: number) => calculateXPForNextLevel(xp), []);

  return useMemo(() => ({
    habits,
    moods,
    isLoading,
    todaysMood,
    habitsCompletedToday,
    userStats,
    addHabit,
    updateHabit,
    deleteHabit,
    completeHabit,
    uncompleteHabit,
    addMoodEntry,
    calculateXPForNextLevel: calculateXPForNextLevelMemo,
  }), [habits, moods, isLoading, todaysMood, habitsCompletedToday, userStats, addHabit, updateHabit, deleteHabit, completeHabit, uncompleteHabit, addMoodEntry, calculateXPForNextLevelMemo]);
});