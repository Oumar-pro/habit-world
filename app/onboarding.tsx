import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Target,
  Trophy,
  Heart,
  Sparkles,
  Globe,
} from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';

const ONBOARDING_KEY = 'habitworld_onboarding_completed';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { language, changeLanguage, t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { icon: Globe },
    { icon: Target },
    { icon: Trophy },
    { icon: Heart },
    { icon: Sparkles },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      console.log('Onboarding completed, navigating to auth');
      setTimeout(() => {
        router.replace('/auth');
      }, 100);
    } catch (error) {
      console.error('Error saving onboarding status:', error);
    }
  };

  const renderLanguageSelection = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>{t.onboarding.selectLanguage}</Text>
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
  );

  const renderFeatureStep = (stepIndex: number) => {
    const titles = [
      '',
      t.onboarding.feature1Title,
      t.onboarding.feature2Title,
      t.onboarding.feature3Title,
      t.onboarding.readyTitle,
    ];
    const descriptions = [
      '',
      t.onboarding.feature1Description,
      t.onboarding.feature2Description,
      t.onboarding.feature3Description,
      t.onboarding.readyDescription,
    ];

    return (
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>{titles[stepIndex]}</Text>
        <Text style={styles.stepDescription}>{descriptions[stepIndex]}</Text>
      </View>
    );
  };

  const IconComponent = steps[currentStep].icon;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={[styles.header, { paddingTop: 20 }]}>
          {currentStep === 0 ? (
            <View style={styles.welcomeHeader}>
              <Text style={styles.welcomeTitle}>{t.onboarding.welcome}</Text>
              <Text style={styles.welcomeSubtitle}>
                {t.onboarding.welcomeSubtitle}
              </Text>
            </View>
          ) : (
            <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
              <Text style={styles.skipText}>{t.common.skip}</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <IconComponent size={80} color="#000000" />
          </View>
        </View>

        <View style={styles.contentSection}>
          {currentStep === 0
            ? renderLanguageSelection()
            : renderFeatureStep(currentStep)}
        </View>

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {steps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  index === currentStep && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>

          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <View style={styles.nextButtonContent}>
              <Text style={styles.nextButtonText}>
                {currentStep === steps.length - 1
                  ? t.common.getStarted
                  : t.common.next}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    minHeight: 100,
  },
  welcomeHeader: {
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  skipButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  skipText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
  },
  iconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#f9fafb',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  contentSection: {
    paddingHorizontal: 32,
    paddingBottom: 40,
  },
  stepContent: {
    alignItems: 'center',
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 16,
  },
  stepDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  languageButtons: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 24,
  },
  languageButton: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    minWidth: 140,
  },
  languageButtonActive: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },
  languageFlag: {
    fontSize: 48,
    marginBottom: 8,
  },
  languageText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  languageTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 32,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e5e7eb',
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: '#000000',
  },
  nextButton: {
    backgroundColor: '#000000',
    borderRadius: 16,
    overflow: 'hidden',
  },
  nextButtonContent: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
});
