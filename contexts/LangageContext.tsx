import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useMemo, useCallback } from 'react';

const STORAGE_KEY = 'habitworld_language';

export type Language = 'fr' | 'en';

export interface Translations {
  common: {
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    back: string;
    next: string;
    skip: string;
    getStarted: string;
  };
  onboarding: {
    welcome: string;
    welcomeSubtitle: string;
    selectLanguage: string;
    feature1Title: string;
    feature1Description: string;
    feature2Title: string;
    feature2Description: string;
    feature3Title: string;
    feature3Description: string;
    readyTitle: string;
    readyDescription: string;
  };
  home: {
    greeting: string;
    subtitle: string;
    level: string;
    todayProgress: string;
    complete: string;
    habitsDone: string;
    bestStreak: string;
    perfectDays: string;
    yourHabits: string;
    today: string;
    noHabits: string;
    noHabitsDescription: string;
    currentLevel: string;
    experience: string;
  };
  addHabit: {
    title: string;
    habitDetails: string;
    titleLabel: string;
    titlePlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    category: string;
    frequency: string;
    daily: string;
    weekly: string;
    timesPerWeek: string;
    createHabit: string;
    errorTitle: string;
    errorMessage: string;
    successTitle: string;
    successMessage: string;
  };
  stats: {
    title: string;
    subtitle: string;
    totalHabits: string;
    bestStreak: string;
    perfectDays: string;
    currentLevel: string;
    categoryBreakdown: string;
    habits: string;
    completions: string;
    noData: string;
    noDataDescription: string;
    achievementProgress: string;
    streakMaster: string;
    streakMasterDescription: string;
    habitCollector: string;
    habitCollectorDescription: string;
    days: string;
  };
  profile: {
    title: string;
    subtitle: string;
    howFeeling: string;
    yourJourney: string;
    totalXP: string;
    perfectDays: string;
    bestStreak: string;
    totalHabits: string;
    levelProgress: string;
    level: string;
    toNextLevel: string;
    todayMood: string;
    feeling: string;
  };
  categories: {
    health: string;
    productivity: string;
    wellness: string;
    fitness: string;
    learning: string;
    social: string;
  };
  moods: {
    excellent: string;
    good: string;
    neutral: string;
    bad: string;
    terrible: string;
  };
}

const translations: Record<Language, Translations> = {
  fr: {
    common: {
      loading: 'Chargement...',
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      back: 'Retour',
      next: 'Suivant',
      skip: 'Passer',
      getStarted: 'Commencer',
    },
    onboarding: {
      welcome: 'Bienvenue sur HabitWorld',
      welcomeSubtitle: 'Construisez de meilleures habitudes, une journée à la fois',
      selectLanguage: 'Choisissez votre langue',
      feature1Title: 'Suivez vos habitudes',
      feature1Description: 'Créez et suivez vos habitudes quotidiennes avec des rappels intelligents',
      feature2Title: 'Gamification immersive',
      feature2Description: 'Gagnez des XP, montez de niveau et débloquez des récompenses',
      feature3Title: 'Suivi émotionnel',
      feature3Description: 'Suivez votre humeur et découvrez les corrélations avec vos habitudes',
      readyTitle: 'Prêt à commencer ?',
      readyDescription: 'Commencez votre voyage vers de meilleures habitudes dès aujourd\'hui',
    },
    home: {
      greeting: 'Bonjour ! 🌟',
      subtitle: 'Construisons de bonnes habitudes aujourd\'hui',
      level: 'Niveau',
      todayProgress: 'Progrès du jour',
      complete: 'Terminé',
      habitsDone: 'Habitudes faites',
      bestStreak: 'Meilleure série',
      perfectDays: 'Jours parfaits',
      yourHabits: 'Vos habitudes',
      today: 'Aujourd\'hui',
      noHabits: 'Aucune habitude',
      noHabitsDescription: 'Commencez à construire de bonnes habitudes en ajoutant votre première !',
      currentLevel: 'Niveau actuel',
      experience: 'Expérience',
    },
    addHabit: {
      title: 'Créer une nouvelle habitude',
      habitDetails: 'Détails de l\'habitude',
      titleLabel: 'Titre *',
      titlePlaceholder: 'ex: Boire 8 verres d\'eau',
      descriptionLabel: 'Description (Optionnel)',
      descriptionPlaceholder: 'Ajoutez plus de détails sur votre habitude...',
      category: 'Catégorie',
      frequency: 'Fréquence',
      daily: 'Quotidien',
      weekly: 'Hebdomadaire',
      timesPerWeek: 'fois par semaine',
      createHabit: 'Créer l\'habitude',
      errorTitle: 'Erreur',
      errorMessage: 'Veuillez entrer un titre pour l\'habitude',
      successTitle: 'Succès',
      successMessage: 'Habitude créée avec succès !',
    },
    stats: {
      title: 'Vos progrès',
      subtitle: 'Suivez votre parcours d\'habitudes',
      totalHabits: 'Total habitudes',
      bestStreak: 'Meilleure série',
      perfectDays: 'Jours parfaits',
      currentLevel: 'Niveau actuel',
      categoryBreakdown: 'Répartition par catégorie',
      habits: 'habitudes',
      completions: 'complétions',
      noData: 'Pas encore de données',
      noDataDescription: 'Commencez à suivre des habitudes pour voir vos progrès ici',
      achievementProgress: 'Progrès des succès',
      streakMaster: 'Maître des séries',
      streakMasterDescription: 'Maintenez une série de 7 jours sur n\'importe quelle habitude',
      habitCollector: 'Collectionneur d\'habitudes',
      habitCollectorDescription: 'Créez 5 habitudes différentes',
      days: 'jours',
    },
    profile: {
      title: 'Votre profil',
      subtitle: 'Constructeur d\'habitudes',
      howFeeling: 'Comment vous sentez-vous aujourd\'hui ?',
      yourJourney: 'Votre parcours',
      totalXP: 'XP total gagné',
      perfectDays: 'Jours parfaits',
      bestStreak: 'Meilleure série',
      totalHabits: 'Total habitudes',
      levelProgress: 'Progression du niveau',
      level: 'Niveau',
      toNextLevel: 'XP pour le prochain niveau',
      todayMood: 'Humeur du jour',
      feeling: 'Vous vous sentez',
    },
    categories: {
      health: 'Santé',
      productivity: 'Productivité',
      wellness: 'Bien-être',
      fitness: 'Fitness',
      learning: 'Apprentissage',
      social: 'Social',
    },
    moods: {
      excellent: 'Excellent',
      good: 'Bien',
      neutral: 'Neutre',
      bad: 'Mal',
      terrible: 'Terrible',
    },
  },
  en: {
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      back: 'Back',
      next: 'Next',
      skip: 'Skip',
      getStarted: 'Get Started',
    },
    onboarding: {
      welcome: 'Welcome to HabitWorld',
      welcomeSubtitle: 'Build better habits, one day at a time',
      selectLanguage: 'Choose your language',
      feature1Title: 'Track Your Habits',
      feature1Description: 'Create and track your daily habits with smart reminders',
      feature2Title: 'Immersive Gamification',
      feature2Description: 'Earn XP, level up, and unlock rewards',
      feature3Title: 'Emotional Tracking',
      feature3Description: 'Track your mood and discover correlations with your habits',
      readyTitle: 'Ready to Start?',
      readyDescription: 'Begin your journey to better habits today',
    },
    home: {
      greeting: 'Good morning! 🌟',
      subtitle: 'Let\'s build great habits today',
      level: 'Level',
      todayProgress: 'Today\'s Progress',
      complete: 'Complete',
      habitsDone: 'Habits Done',
      bestStreak: 'Best Streak',
      perfectDays: 'Perfect Days',
      yourHabits: 'Your Habits',
      today: 'Today',
      noHabits: 'No habits yet',
      noHabitsDescription: 'Start building great habits by adding your first one!',
      currentLevel: 'Current Level',
      experience: 'Experience',
    },
    addHabit: {
      title: 'Create New Habit',
      habitDetails: 'Habit Details',
      titleLabel: 'Title *',
      titlePlaceholder: 'e.g., Drink 8 glasses of water',
      descriptionLabel: 'Description (Optional)',
      descriptionPlaceholder: 'Add more details about your habit...',
      category: 'Category',
      frequency: 'Frequency',
      daily: 'Daily',
      weekly: 'Weekly',
      timesPerWeek: 'times per week',
      createHabit: 'Create Habit',
      errorTitle: 'Error',
      errorMessage: 'Please enter a habit title',
      successTitle: 'Success',
      successMessage: 'Habit created successfully!',
    },
    stats: {
      title: 'Your Progress',
      subtitle: 'Track your habit journey',
      totalHabits: 'Total Habits',
      bestStreak: 'Best Streak',
      perfectDays: 'Perfect Days',
      currentLevel: 'Current Level',
      categoryBreakdown: 'Category Breakdown',
      habits: 'habits',
      completions: 'completions',
      noData: 'No data yet',
      noDataDescription: 'Start tracking habits to see your progress here',
      achievementProgress: 'Achievement Progress',
      streakMaster: 'Streak Master',
      streakMasterDescription: 'Maintain a 7-day streak on any habit',
      habitCollector: 'Habit Collector',
      habitCollectorDescription: 'Create 5 different habits',
      days: 'days',
    },
    profile: {
      title: 'Your Profile',
      subtitle: 'Habit Builder',
      howFeeling: 'How are you feeling today?',
      yourJourney: 'Your Journey',
      totalXP: 'Total XP Earned',
      perfectDays: 'Perfect Days',
      bestStreak: 'Best Streak',
      totalHabits: 'Total Habits',
      levelProgress: 'Level Progress',
      level: 'Level',
      toNextLevel: 'XP to next level',
      todayMood: 'Today\'s Mood',
      feeling: 'You\'re feeling',
    },
    categories: {
      health: 'Health',
      productivity: 'Productivity',
      wellness: 'Wellness',
      fitness: 'Fitness',
      learning: 'Learning',
      social: 'Social',
    },
    moods: {
      excellent: 'Excellent',
      good: 'Good',
      neutral: 'Neutral',
      bad: 'Bad',
      terrible: 'Terrible',
    },
  },
};

export const [LanguageProvider, useLanguage] = createContextHook(() => {
  const [language, setLanguage] = useState<Language>('fr');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && (stored === 'fr' || stored === 'en')) {
          setLanguage(stored);
        }
      } catch (error) {
        console.error('Error loading language:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguage();
  }, []);

  const changeLanguage = useCallback(async (newLanguage: Language) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, newLanguage);
      setLanguage(newLanguage);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  }, []);

  const t = useMemo(() => translations[language], [language]);

  return useMemo(() => ({
    language,
    changeLanguage,
    t,
    isLoading,
  }), [language, changeLanguage, t, isLoading]);
});
