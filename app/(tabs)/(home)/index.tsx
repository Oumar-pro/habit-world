import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  PanResponder,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Flame, 
  Target, 
  Trophy, 
  Calendar,
  CheckCircle2,
  Circle,
  Sparkles,
  TrendingUp,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { useHabits } from '@/contexts/HabitContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { Habit } from '@/types/habit';

interface ProgressRingProps {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string[];
}

const ProgressRing: React.FC<ProgressRingProps> = ({ progress, size, strokeWidth, color }) => {
  return (
    <View style={{ width: size, height: size, position: 'relative' }}>
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: strokeWidth,
        borderColor: '#f3f4f6',
        position: 'absolute',
      }} />
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: strokeWidth,
        borderColor: 'transparent',
        borderTopColor: progress > 0 ? color[0] : 'transparent',
        borderRightColor: progress > 25 ? color[0] : 'transparent',
        borderBottomColor: progress > 50 ? color[0] : 'transparent',
        borderLeftColor: progress > 75 ? color[0] : 'transparent',
        transform: [{ rotate: '-90deg' }],
        position: 'absolute',
      }} />
    </View>
  );
};

interface HabitCardProps {
  habit: Habit;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  isCompleted: boolean;
}

const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggle, onDelete, isCompleted }) => {
  const { t } = useLanguage();
  const translateX = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          translateX.setValue(Math.max(gestureState.dx, -100));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50) {
          Animated.spring(translateX, {
            toValue: -100,
            useNativeDriver: true,
          }).start();
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    onToggle(habit.id);
  };

  const handleDelete = () => {
    Alert.alert(
      t.common.delete,
      `${t.common.delete} "${habit.title}"?`,
      [
        { text: t.common.cancel, style: 'cancel' },
        { 
          text: t.common.delete, 
          style: 'destructive',
          onPress: () => onDelete(habit.id)
        }
      ]
    );
  };

  const categoryColor = Colors.categories[habit.category as keyof typeof Colors.categories];

  return (
    <View style={styles.habitCardContainer}>
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]} 
          onPress={handleDelete}
        >
          <Trash2 size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>
      
      <Animated.View 
        style={[
          styles.habitCard, 
          { 
            transform: [{ scale: scaleAnim }, { translateX }] 
          }
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity onPress={handlePress} style={styles.habitCardContent}>
          <View style={styles.habitHeader}>
            <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
            <View style={styles.habitInfo}>
              <Text style={styles.habitTitle}>{habit.title}</Text>
              <Text style={styles.habitCategory}>{t.categories[habit.category as keyof typeof t.categories]}</Text>
            </View>
            <View style={styles.habitActions}>
              <View style={styles.streakContainer}>
                <Flame size={16} color="#f59e0b" />
                <Text style={styles.streakText}>{habit.currentStreak}</Text>
              </View>
              <TouchableOpacity onPress={handlePress} style={styles.checkButton}>
                {isCompleted ? (
                  <CheckCircle2 size={32} color={categoryColor} />
                ) : (
                  <Circle size={32} color="#d1d5db" />
                )}
              </TouchableOpacity>
            </View>
          </View>
          
          {habit.description && (
            <Text style={styles.habitDescription}>{habit.description}</Text>
          )}
          
          <View style={styles.habitStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{t.home.level} {habit.level}</Text>
              <Text style={styles.statLabel}>{t.home.currentLevel}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{habit.xp} XP</Text>
              <Text style={styles.statLabel}>{t.home.experience}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{habit.longestStreak}</Text>
              <Text style={styles.statLabel}>{t.home.bestStreak}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { 
    habits, 
    habitsCompletedToday, 
    userStats, 
    completeHabit, 
    uncompleteHabit,
    deleteHabit,
    isLoading 
  } = useHabits();

  const todayProgress = habits.length > 0 ? (habitsCompletedToday.length / habits.length) * 100 : 0;

  const handleToggleHabit = (habitId: string) => {
    const isCompleted = habitsCompletedToday.some(h => h.id === habitId);
    if (isCompleted) {
      uncompleteHabit(habitId);
    } else {
      completeHabit(habitId);
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    deleteHabit(habitId);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t.common.loading}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>{t.home.greeting}</Text>
            <Text style={styles.subtitle}>{t.home.subtitle}</Text>
          </View>
          <View style={styles.levelBadge}>
            <Sparkles size={16} color="#ffffff" />
            <Text style={styles.levelText}>{t.home.level} {userStats.currentLevel}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.progressSection}>
          <Text style={styles.sectionTitle}>{t.home.todayProgress}</Text>
          <View style={styles.progressCard}>
            <View style={styles.progressRingContainer}>
              <ProgressRing
                progress={todayProgress}
                size={120}
                strokeWidth={8}
                color={Colors.gradients.primary}
              />
              <View style={styles.progressCenter}>
                <Text style={styles.progressPercentage}>{Math.round(todayProgress)}%</Text>
                <Text style={styles.progressLabel}>{t.home.complete}</Text>
              </View>
            </View>
            <View style={styles.progressStats}>
              <View style={styles.progressStat}>
                <Target size={20} color={Colors.light.tint} />
                <Text style={styles.progressStatValue}>{habitsCompletedToday.length}/{habits.length}</Text>
                <Text style={styles.progressStatLabel}>{t.home.habitsDone}</Text>
              </View>
              <View style={styles.progressStat}>
                <Trophy size={20} color="#f59e0b" />
                <Text style={styles.progressStatValue}>{userStats.longestStreak}</Text>
                <Text style={styles.progressStatLabel}>{t.home.bestStreak}</Text>
              </View>
              <View style={styles.progressStat}>
                <TrendingUp size={20} color="#10b981" />
                <Text style={styles.progressStatValue}>{userStats.perfectDays}</Text>
                <Text style={styles.progressStatLabel}>{t.home.perfectDays}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.habitsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t.home.yourHabits}</Text>
            <View style={styles.todayBadge}>
              <Calendar size={14} color="#6b7280" />
              <Text style={styles.todayText}>{t.home.today}</Text>
            </View>
          </View>
          
          {habits.length === 0 ? (
            <View style={styles.emptyState}>
              <Target size={48} color="#d1d5db" />
              <Text style={styles.emptyTitle}>{t.home.noHabits}</Text>
              <Text style={styles.emptyDescription}>
                {t.home.noHabitsDescription}
              </Text>
            </View>
          ) : (
            <View style={styles.habitsList}>
              {habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onToggle={handleToggleHabit}
                  onDelete={handleDeleteHabit}
                  isCompleted={habitsCompletedToday.some(h => h.id === habit.id)}
                />
              ))}
            </View>
          )}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity 
        style={[styles.fab, { bottom: insets.bottom + 80 }]}
        onPress={() => router.push('/add-habit')}
      >
        <View style={styles.fabContent}>
          <Plus size={28} color="#ffffff" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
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
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e7ff',
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  levelText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  progressSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
  },
  progressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  progressRingContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercentage: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
  },
  progressLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  progressStats: {
    flex: 1,
    gap: 16,
  },
  progressStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    minWidth: 40,
  },
  progressStatLabel: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  habitsSection: {
    marginTop: 32,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  todayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  todayText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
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
  },
  habitsList: {
    gap: 16,
  },
  habitCardContainer: {
    position: 'relative',
  },
  actionsContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 16,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  editButton: {
    backgroundColor: '#3b82f6',
  },
  habitCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  habitCardContent: {
    padding: 20,
  },
  habitHeader: {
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
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  habitCategory: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  habitActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f59e0b',
  },
  checkButton: {
    padding: 4,
  },
  habitDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  habitStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#9ca3af',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  fabContent: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
