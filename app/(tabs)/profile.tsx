import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  User,
  Heart,
  Calendar,
  Zap,
  Globe,
  Sparkles,
} from 'lucide-react-native';
import { useHabits } from '@/contexts/HabitContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { router } from 'expo-router';
import Colors from '@/constants/colors';

const moodOptions = [
  { key: 'excellent', emoji: '😄' },
  { key: 'good', emoji: '😊' },
  { key: 'neutral', emoji: '😐' },
  { key: 'bad', emoji: '😔' },
  { key: 'terrible', emoji: '😢' },
] as const;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { userStats, todaysMood, addMoodEntry } = useHabits();
  const { t, language, changeLanguage } = useLanguage();
  const { isPremium, subscription, habitLimit } = useSubscription();
  const [selectedMood, setSelectedMood] = useState<typeof moodOptions[number]['key'] | null>(
    todaysMood?.mood || null
  );

  const handleMoodSelect = (mood: typeof moodOptions[number]['key']) => {
    setSelectedMood(mood);
    addMoodEntry({
      date: new Date().toISOString().split('T')[0],
      mood,
      energy: 3,
      stress: 3,
    });
  };

  const getTodayDate = () => {
    return new Date().toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const moodColor = selectedMood ? Colors.gradients.mood[selectedMood][0] : '#6b7280';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>{t.profile.title}</Text>
            <Text style={styles.headerSubtitle}>{t.profile.level} {userStats.currentLevel} {t.profile.subtitle}</Text>
          </View>
          <View style={styles.avatarContainer}>
            <User size={32} color="#ffffff" />
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Heart size={20} color="#ec4899" />
            <Text style={styles.sectionTitle}>{t.profile.howFeeling}</Text>
          </View>
          <Text style={styles.dateText}>{getTodayDate()}</Text>
          
          <View style={styles.moodGrid}>
            {moodOptions.map((mood) => {
              const isSelected = selectedMood === mood.key;
              const color = Colors.gradients.mood[mood.key][0];
              
              return (
                <TouchableOpacity
                  key={mood.key}
                  style={[
                    styles.moodCard,
                    isSelected && { 
                      backgroundColor: color + '20', 
                      borderColor: color,
                      borderWidth: 2,
                    }
                  ]}
                  onPress={() => handleMoodSelect(mood.key)}
                >
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text style={[
                    styles.moodLabel,
                    isSelected && { color: color, fontWeight: '600' as const }
                  ]}>
                    {t.moods[mood.key]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Sparkles size={20} color="#6366f1" />
            <Text style={styles.sectionTitle}>{t.profile.yourJourney}</Text>
          </View>
          
          <View style={styles.journeyCard}>
            <View style={styles.journeyGradient}>
              <View style={styles.journeyContent}>
                <View style={styles.journeyIcon}>
                  <Zap size={28} color="#ffffff" />
                </View>
                <View style={styles.journeyText}>
                  <Text style={styles.journeyTitle}>{t.profile.totalXP}</Text>
                  <Text style={styles.journeyValue}>{userStats.totalXP} XP</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Calendar size={24} color="#ffffff" />
              </View>
              <Text style={styles.statNumber}>{userStats.perfectDays}</Text>
              <Text style={styles.statText}>{t.profile.perfectDays}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Heart size={24} color="#ffffff" />
              </View>
              <Text style={styles.statNumber}>{userStats.longestStreak}</Text>
              <Text style={styles.statText}>{t.profile.bestStreak}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Sparkles size={24} color="#ffffff" />
              </View>
              <Text style={styles.statNumber}>{userStats.totalHabits}</Text>
              <Text style={styles.statText}>{t.profile.totalHabits}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Zap size={20} color="#f59e0b" />
            <Text style={styles.sectionTitle}>{t.profile.levelProgress}</Text>
          </View>
          
          <View style={styles.levelCard}>
            <View style={styles.levelHeader}>
              <Text style={styles.currentLevel}>{t.profile.level} {userStats.currentLevel}</Text>
              <Text style={styles.nextLevel}>{t.profile.level} {userStats.currentLevel + 1}</Text>
            </View>
            
            <View style={styles.xpProgress}>
              <View style={styles.xpBar}>
                <View
                  style={[
                    styles.xpFill,
                    { 
                      width: `${((userStats.totalXP % 100) / 100) * 100}%`,
                      backgroundColor: '#000000'
                    }
                  ]} 
                />
              </View>
              <Text style={styles.xpText}>
                {userStats.totalXP % 100}/100 XP {t.profile.toNextLevel}
              </Text>
            </View>
          </View>
        </View>

        {selectedMood && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Heart size={20} color={moodColor} />
              <Text style={styles.sectionTitle}>{t.profile.todayMood}</Text>
            </View>
            <View style={[styles.moodSummary, { borderColor: moodColor + '40', backgroundColor: moodColor + '10' }]}>
              <View style={styles.moodSummaryGradient}>
                <Text style={styles.moodSummaryEmoji}>
                  {moodOptions.find(m => m.key === selectedMood)?.emoji}
                </Text>
                <Text style={styles.moodSummaryText}>
                  {t.profile.feeling} {t.moods[selectedMood].toLowerCase()}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Sparkles size={20} color="#000000" />
            <Text style={styles.sectionTitle}>
              {language === 'fr' ? 'Abonnement' : 'Subscription'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.subscriptionCard}
            onPress={() => router.push('/subscription')}
          >
            <View style={styles.subscriptionContent}>
              <View style={styles.subscriptionIcon}>
                <Sparkles size={24} color="#000000" />
              </View>
              <View style={styles.subscriptionText}>
                <Text style={styles.subscriptionTitle}>
                  {isPremium
                    ? language === 'fr'
                      ? 'Premium Actif'
                      : 'Premium Active'
                    : language === 'fr'
                    ? 'Passer à Premium'
                    : 'Upgrade to Premium'}
                </Text>
                <Text style={styles.subscriptionSubtitle}>
                  {isPremium
                    ? language === 'fr'
                      ? `Plan ${subscription.tier === 'yearly' ? 'annuel' : 'mensuel'}`
                      : `${subscription.tier === 'yearly' ? 'Yearly' : 'Monthly'} plan`
                    : language === 'fr'
                    ? `Actuellement: ${habitLimit} habitudes max`
                    : `Currently: ${habitLimit} habits max`}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Globe size={20} color="#6b7280" />
            <Text style={styles.sectionTitle}>{t.onboarding.selectLanguage}</Text>
          </View>
          <View style={styles.languageButtons}>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === 'fr' && styles.languageButtonActive,
              ]}
              onPress={() => changeLanguage('fr')}
            >
              <Text style={styles.languageFlag}>🇫🇷</Text>
              <Text
                style={[
                  styles.languageText,
                  language === 'fr' && styles.languageTextActive,
                ]}
              >
                Français
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.languageButton,
                language === 'en' && styles.languageButtonActive,
              ]}
              onPress={() => changeLanguage('en')}
            >
              <Text style={styles.languageFlag}>🇬🇧</Text>
              <Text
                style={[
                  styles.languageText,
                  language === 'en' && styles.languageTextActive,
                ]}
              >
                English
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#000000',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#e5e7eb',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 24,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moodCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    minWidth: '18%',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  journeyCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  journeyGradient: {
    padding: 24,
    backgroundColor: '#000000',
  },
  journeyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  journeyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  journeyText: {
    flex: 1,
  },
  journeyTitle: {
    fontSize: 16,
    color: '#e5e7eb',
    marginBottom: 4,
    fontWeight: '500',
  },
  journeyValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    backgroundColor: '#000000',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  statText: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  levelCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  currentLevel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  nextLevel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  xpProgress: {
    gap: 8,
  },
  xpBar: {
    height: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 6,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 6,
  },
  xpText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  moodSummary: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  moodSummaryGradient: {
    padding: 24,
    alignItems: 'center',
  },
  moodSummaryEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  moodSummaryText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    fontWeight: '600',
  },
  languageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  languageButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  languageButtonActive: {
    borderColor: '#000000',
    backgroundColor: '#00000010',
  },
  languageFlag: {
    fontSize: 32,
    marginBottom: 8,
  },
  languageText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  languageTextActive: {
    color: '#000000',
    fontWeight: '700',
  },
  subscriptionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#000000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  subscriptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subscriptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  subscriptionText: {
    flex: 1,
  },
  subscriptionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  subscriptionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
});
