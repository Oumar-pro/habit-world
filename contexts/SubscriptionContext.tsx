import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useMemo, useCallback } from 'react';

const STORAGE_KEY = 'habitworld_subscription';

export type SubscriptionTier = 'free' | 'monthly' | 'yearly';

export interface SubscriptionData {
  tier: SubscriptionTier;
  purchaseDate?: string;
  expiryDate?: string;
}

const FREE_HABIT_LIMIT = 3;

export const [SubscriptionProvider, useSubscription] = createContextHook(() => {
  const [subscription, setSubscription] = useState<SubscriptionData>({
    tier: 'free',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSubscription = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const data = JSON.parse(stored);
          setSubscription(data);
        }
      } catch (error) {
        console.error('Error loading subscription:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSubscription();
  }, []);

  const saveSubscription = async (data: SubscriptionData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSubscription(data);
    } catch (error) {
      console.error('Error saving subscription:', error);
    }
  };

  const upgradeToPremium = useCallback(async (tier: 'monthly' | 'yearly') => {
    const now = new Date();
    const expiryDate = new Date(now);
    
    if (tier === 'monthly') {
      expiryDate.setMonth(expiryDate.getMonth() + 1);
    } else {
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    }

    const newSubscription: SubscriptionData = {
      tier,
      purchaseDate: now.toISOString(),
      expiryDate: expiryDate.toISOString(),
    };

    await saveSubscription(newSubscription);
  }, []);

  const cancelSubscription = useCallback(async () => {
    const newSubscription: SubscriptionData = {
      tier: 'free',
    };
    await saveSubscription(newSubscription);
  }, []);

  const isPremium = useMemo(() => {
    if (subscription.tier === 'free') return false;
    
    if (subscription.expiryDate) {
      const expiry = new Date(subscription.expiryDate);
      const now = new Date();
      return expiry > now;
    }
    
    return false;
  }, [subscription]);

  const canAddHabit = useCallback((currentHabitCount: number) => {
    if (isPremium) return true;
    return currentHabitCount < FREE_HABIT_LIMIT;
  }, [isPremium]);

  const habitLimit = useMemo(() => {
    return isPremium ? Infinity : FREE_HABIT_LIMIT;
  }, [isPremium]);

  return useMemo(() => ({
    subscription,
    isLoading,
    isPremium,
    canAddHabit,
    habitLimit,
    upgradeToPremium,
    cancelSubscription,
  }), [subscription, isLoading, isPremium, canAddHabit, habitLimit, upgradeToPremium, cancelSubscription]);
});
