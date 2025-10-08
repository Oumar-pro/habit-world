import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  X,
  Heart,
  Brain,
  Dumbbell,
  BookOpen,
  Users,
  Zap,
} from 'lucide-react-native';
import { useHabits } from '@/contexts/HabitContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { router } from 'expo-router';
import Colors from '@/constants/colors';

const categories = [
  { key: 'health', icon: Heart },
  { key: 'productivity', icon: Brain },
  { key: 'wellness', icon: Zap },
  { key: 'fitness', icon: Dumbbell },
  { key: 'learning', icon: BookOpen },
  { key: 'social', icon: Users },
] as const;

export default function AddHabitScreen() {
  const insets = useSafeAreaInsets();
  const { addHabit, habits } = useHabits();
  const { t, language } = useLanguage();
  const { canAddHabit, habitLimit, isPremium } = useSubscription();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<typeof categories[number]['key']>('health');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [weeklyCount, setWeeklyCount] = useState(3);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert(t.addHabit.errorTitle, t.addHabit.errorMessage);
      return;
    }

    if (!canAddHabit(habits.length)) {
      Alert.alert(
        language === 'fr' ? 'Limite atteinte' : 'Limit reached',
        language === 'fr'
          ? `Vous avez atteint la limite de ${habitLimit} habitudes. Passez à Premium pour des habitudes illimitées.`
          : `You've reached the limit of ${habitLimit} habits. Upgrade to Premium for unlimited habits.`,
        [
          { text: language === 'fr' ? 'Annuler' : 'Cancel', style: 'cancel' },
          {
            text: language === 'fr' ? 'Voir Premium' : 'View Premium',
            onPress: () => {
              router.back();
              router.push('/subscription');
            },
          },
        ]
      );
      return;
    }

    const categoryColor = Colors.categories[selectedCategory];
    
    addHabit({
      title: title.trim(),
      description: description.trim() || undefined,
      category: selectedCategory,
      frequency,
      targetCount: frequency === 'weekly' ? weeklyCount : 1,
      color: categoryColor,
      icon: selectedCategory,
    });

    Alert.alert(t.addHabit.successTitle, t.addHabit.successMessage, [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{t.addHabit.title}</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            <X size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.addHabit.habitDetails}</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.addHabit.titleLabel}</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder={t.addHabit.titlePlaceholder}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t.addHabit.descriptionLabel}</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder={t.addHabit.descriptionPlaceholder}
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.addHabit.category}</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => {
              const IconComponent = category.icon;
              const isSelected = selectedCategory === category.key;
              const categoryColor = Colors.categories[category.key];
              
              return (
                <TouchableOpacity
                  key={category.key}
                  style={[
                    styles.categoryCard,
                    isSelected && { backgroundColor: categoryColor + '20', borderColor: categoryColor }
                  ]}
                  onPress={() => setSelectedCategory(category.key)}
                >
                  <IconComponent 
                    size={24} 
                    color={isSelected ? categoryColor : '#6b7280'} 
                  />
                  <Text style={[
                    styles.categoryLabel,
                    isSelected && { color: categoryColor, fontWeight: '600' as const }
                  ]}>
                    {t.categories[category.key]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.addHabit.frequency}</Text>
          <View style={styles.frequencyContainer}>
            <TouchableOpacity
              style={[
                styles.frequencyButton,
                frequency === 'daily' && styles.frequencyButtonActive
              ]}
              onPress={() => setFrequency('daily')}
            >
              <Text style={[
                styles.frequencyButtonText,
                frequency === 'daily' && styles.frequencyButtonTextActive
              ]}>
                {t.addHabit.daily}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.frequencyButton,
                frequency === 'weekly' && styles.frequencyButtonActive
              ]}
              onPress={() => setFrequency('weekly')}
            >
              <Text style={[
                styles.frequencyButtonText,
                frequency === 'weekly' && styles.frequencyButtonTextActive
              ]}>
                {t.addHabit.weekly}
              </Text>
            </TouchableOpacity>
          </View>

          {frequency === 'weekly' && (
            <View style={styles.weeklyCountContainer}>
              <Text style={styles.weeklyCountLabel}>{t.addHabit.timesPerWeek}</Text>
              <View style={styles.weeklyCountButtons}>
                {[1, 2, 3, 4, 5, 6, 7].map((count) => (
                  <TouchableOpacity
                    key={count}
                    style={[
                      styles.countButton,
                      weeklyCount === count && styles.countButtonActive
                    ]}
                    onPress={() => setWeeklyCount(count)}
                  >
                    <Text style={[
                      styles.countButtonText,
                      weeklyCount === count && styles.countButtonTextActive
                    ]}>
                      {count}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <View style={styles.saveButtonGradient}>
            <Text style={styles.saveButtonText}>{t.addHabit.createHabit}</Text>
          </View>
        </TouchableOpacity>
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
    paddingVertical: 16,
    backgroundColor: '#000000',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1f2937',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: '30%',
    borderWidth: 2,
    borderColor: '#f3f4f6',
  },
  categoryLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  frequencyContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  frequencyButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f3f4f6',
  },
  frequencyButtonActive: {
    borderColor: Colors.light.tint,
    backgroundColor: Colors.light.tint + '10',
  },
  frequencyButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
  },
  frequencyButtonTextActive: {
    color: Colors.light.tint,
    fontWeight: '600',
  },
  weeklyCountContainer: {
    marginTop: 20,
  },
  weeklyCountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  weeklyCountButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  countButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countButtonActive: {
    borderColor: Colors.light.tint,
    backgroundColor: Colors.light.tint + '10',
  },
  countButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
  },
  countButtonTextActive: {
    color: Colors.light.tint,
    fontWeight: '700',
  },
  saveButton: {
    marginTop: 32,
    marginBottom: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
