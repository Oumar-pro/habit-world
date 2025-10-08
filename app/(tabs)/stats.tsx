import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  BarChart3,
  Trophy,
  Target,
  Calendar,
  TrendingUp,
  Award,
  Zap,
} from 'lucide-react-native';
import { useHabits } from '@/contexts/HabitContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Colors from '@/constants/colors';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { habits, userStats } = useHabits();
  const { t } = useLanguage();

  const categoryStats = React.useMemo(() => {
    const stats: Record<string, { count: number; completed: number }> = {};
    
    habits.forEach(habit => {
      if (!stats[habit.category]) {
        stats[habit.category] = { count: 0, completed: 0 };
      }
      stats[habit.category].count++;
      stats[habit.category].completed += habit.completedDates.length;
    });
    
    return Object.entries(stats).map(([category, data]) => ({
      category,
      count: data.count,
      completed: data.completed,
      color: Colors.categories[category as keyof typeof Colors.categories] || '#6b7280',
    }));
  }, [habits]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>{t.stats.title}</Text>
            <Text style={styles.headerSubtitle}>{t.stats.subtitle}</Text>
          </View>
          <View style={styles.headerIcon}>
            <BarChart3 size={28} color="#ffffff" />
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statGradient}>
              <Target size={28} color="#000000" />
              <Text style={styles.statValue}>{userStats.totalHabits}</Text>
              <Text style={styles.statLabel}>{t.stats.totalHabits}</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statGradient}>
              <Trophy size={28} color="#000000" />
              <Text style={styles.statValue}>{userStats.longestStreak}</Text>
              <Text style={styles.statLabel}>{t.stats.bestStreak}</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statGradient}>
              <Calendar size={28} color="#000000" />
              <Text style={styles.statValue}>{userStats.perfectDays}</Text>
              <Text style={styles.statLabel}>{t.stats.perfectDays}</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statGradient}>
              <Zap size={28} color="#000000" />
              <Text style={styles.statValue}>{t.home.level} {userStats.currentLevel}</Text>
              <Text style={styles.statLabel}>{t.stats.currentLevel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Award size={24} color="#000000" />
            <Text style={styles.sectionTitle}>{t.stats.categoryBreakdown}</Text>
          </View>
          {categoryStats.length > 0 ? (
            <View style={styles.categoryList}>
              {categoryStats.map((stat) => (
                <View key={stat.category} style={styles.categoryItem}>
                  <View style={styles.categoryHeader}>
                    <View style={[styles.categoryDot, { backgroundColor: stat.color }]} />
                    <Text style={styles.categoryName}>{t.categories[stat.category as keyof typeof t.categories]}</Text>
                    <Text style={styles.categoryCount}>{stat.count} {t.stats.habits}</Text>
                  </View>
                  <View style={styles.categoryProgress}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill, 
                          { 
                            width: `${Math.min((stat.completed / (stat.count * 7)) * 100, 100)}%`,
                            backgroundColor: stat.color
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.completionText}>{stat.completed} {t.stats.completions}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <TrendingUp size={48} color="#d1d5db" />
              <Text style={styles.emptyTitle}>{t.stats.noData}</Text>
              <Text style={styles.emptyDescription}>
                {t.stats.noDataDescription}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Trophy size={24} color="#000000" />
            <Text style={styles.sectionTitle}>{t.stats.achievementProgress}</Text>
          </View>
          
          <View style={styles.achievementCard}>
            <View style={styles.achievementIconContainer}>
              <View style={styles.achievementIconGradient}>
                <Trophy size={24} color="#ffffff" />
              </View>
            </View>
            <View style={styles.achievementContent}>
              <Text style={styles.achievementTitle}>{t.stats.streakMaster}</Text>
              <Text style={styles.achievementDescription}>
                {t.stats.streakMasterDescription}
              </Text>
              <View style={styles.achievementProgress}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill, 
                      { 
                        width: `${Math.min((userStats.longestStreak / 7) * 100, 100)}%`,
                        backgroundColor: '#000000'
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {userStats.longestStreak}/7 {t.stats.days}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.achievementCard}>
            <View style={styles.achievementIconContainer}>
              <View style={styles.achievementIconGradient}>
                <Target size={24} color="#ffffff" />
              </View>
            </View>
            <View style={styles.achievementContent}>
              <Text style={styles.achievementTitle}>{t.stats.habitCollector}</Text>
              <Text style={styles.achievementDescription}>
                {t.stats.habitCollectorDescription}
              </Text>
              <View style={styles.achievementProgress}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill, 
                      { 
                        width: `${Math.min((userStats.totalHabits / 5) * 100, 100)}%`,
                        backgroundColor: '#000000'
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {userStats.totalHabits}/5 {t.stats.habits}
                </Text>
              </View>
            </View>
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
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 24,
  },
  statCard: {
    width: '47%',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginTop: 12,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  section: {
    marginTop: 32,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2937',
  },
  categoryList: {
    gap: 16,
  },
  categoryItem: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    textTransform: 'capitalize',
  },
  categoryCount: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  categoryProgress: {
    gap: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  completionText: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 32,
  },
  achievementCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    gap: 16,
  },
  achievementIconContainer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  achievementIconGradient: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    borderRadius: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  achievementProgress: {
    gap: 8,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'right',
    fontWeight: '500',
  },
});
