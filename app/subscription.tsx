import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { X, Check, Crown, Zap } from 'lucide-react-native';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useLanguage } from '@/contexts/LanguageContext';

export default function SubscriptionScreen() {
  const insets = useSafeAreaInsets();
  const { language } = useLanguage();
  const { subscription, isPremium, upgradeToPremium } = useSubscription();

  const handleUpgrade = async (tier: 'monthly' | 'yearly') => {
    Alert.alert(
      language === 'fr' ? 'Abonnement' : 'Subscription',
      language === 'fr' 
        ? `Voulez-vous vous abonner au plan ${tier === 'monthly' ? 'mensuel' : 'annuel'} ?`
        : `Do you want to subscribe to the ${tier === 'monthly' ? 'monthly' : 'yearly'} plan?`,
      [
        {
          text: language === 'fr' ? 'Annuler' : 'Cancel',
          style: 'cancel',
        },
        {
          text: language === 'fr' ? 'Confirmer' : 'Confirm',
          onPress: async () => {
            await upgradeToPremium(tier);
            Alert.alert(
              language === 'fr' ? 'Succès' : 'Success',
              language === 'fr' 
                ? 'Abonnement activé avec succès !'
                : 'Subscription activated successfully!',
              [{ text: 'OK', onPress: () => router.back() }]
            );
          },
        },
      ]
    );
  };

  const features = [
    language === 'fr' ? 'Habitudes illimitées' : 'Unlimited habits',
    language === 'fr' ? 'Statistiques avancées' : 'Advanced statistics',
    language === 'fr' ? 'Synchronisation cloud' : 'Cloud sync',
    language === 'fr' ? 'Thèmes personnalisés' : 'Custom themes',
    language === 'fr' ? 'Support prioritaire' : 'Priority support',
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#000000" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <View style={styles.iconContainer}>
            <Crown size={48} color="#000000" />
          </View>
          <Text style={styles.title}>
            {language === 'fr' ? 'Passez à Premium' : 'Upgrade to Premium'}
          </Text>
          <Text style={styles.subtitle}>
            {language === 'fr'
              ? 'Débloquez toutes les fonctionnalités'
              : 'Unlock all features'}
          </Text>
        </View>

        <View style={styles.featuresSection}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.checkIcon}>
                <Check size={20} color="#10b981" />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        <View style={styles.plansSection}>
          <TouchableOpacity
            style={[styles.planCard, isPremium && subscription.tier === 'yearly' && styles.planCardActive]}
            onPress={() => !isPremium && handleUpgrade('yearly')}
            disabled={isPremium}
          >
            <View style={styles.planBadge}>
              <Zap size={16} color="#ffffff" />
              <Text style={styles.planBadgeText}>
                {language === 'fr' ? 'MEILLEURE OFFRE' : 'BEST VALUE'}
              </Text>
            </View>
            <Text style={styles.planName}>
              {language === 'fr' ? 'Annuel' : 'Yearly'}
            </Text>
            <View style={styles.planPriceContainer}>
              <Text style={styles.planPrice}>29$</Text>
              <Text style={styles.planPeriod}>
                {language === 'fr' ? '/an' : '/year'}
              </Text>
            </View>
            <Text style={styles.planSavings}>
              {language === 'fr' ? 'Économisez 73%' : 'Save 73%'}
            </Text>
            {isPremium && subscription.tier === 'yearly' && (
              <View style={styles.activeLabel}>
                <Text style={styles.activeLabelText}>
                  {language === 'fr' ? 'Actif' : 'Active'}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.planCard, isPremium && subscription.tier === 'monthly' && styles.planCardActive]}
            onPress={() => !isPremium && handleUpgrade('monthly')}
            disabled={isPremium}
          >
            <Text style={styles.planName}>
              {language === 'fr' ? 'Mensuel' : 'Monthly'}
            </Text>
            <View style={styles.planPriceContainer}>
              <Text style={styles.planPrice}>9$</Text>
              <Text style={styles.planPeriod}>
                {language === 'fr' ? '/mois' : '/month'}
              </Text>
            </View>
            <Text style={styles.planDescription}>
              {language === 'fr' ? 'Facturation mensuelle' : 'Billed monthly'}
            </Text>
            {isPremium && subscription.tier === 'monthly' && (
              <View style={styles.activeLabel}>
                <Text style={styles.activeLabelText}>
                  {language === 'fr' ? 'Actif' : 'Active'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.freeSection}>
          <Text style={styles.freeSectionTitle}>
            {language === 'fr' ? 'Version gratuite' : 'Free version'}
          </Text>
          <Text style={styles.freeSectionText}>
            {language === 'fr'
              ? 'Limitée à 3 habitudes maximum'
              : 'Limited to 3 habits maximum'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  featuresSection: {
    marginTop: 32,
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10b98120',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  plansSection: {
    gap: 16,
    marginBottom: 32,
  },
  planCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    position: 'relative',
  },
  planCardActive: {
    borderColor: '#000000',
    backgroundColor: '#ffffff',
  },
  planBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#000000',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  planBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
  },
  planName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  planPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 40,
    fontWeight: '700',
    color: '#000000',
  },
  planPeriod: {
    fontSize: 16,
    color: '#6b7280',
    marginLeft: 4,
  },
  planSavings: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  planDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  activeLabel: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  activeLabelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  freeSection: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  freeSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  freeSectionText: {
    fontSize: 14,
    color: '#6b7280',
  },
});
