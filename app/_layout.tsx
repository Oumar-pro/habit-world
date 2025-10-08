// template
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { HabitProvider } from "@/contexts/HabitContext";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const router = useRouter();
  const segments = useSegments();
  const { isLoading: languageLoading } = useLanguage();
  const [onboardingComplete, setOnboardingComplete] = React.useState<boolean | null>(null);
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const [completed, authStatus] = await Promise.all([
          AsyncStorage.getItem('habitworld_onboarding_completed'),
          AsyncStorage.getItem('habitworld_authenticated')
        ]);
        console.log('Status check:', { completed, authStatus });
        setOnboardingComplete(completed === 'true');
        setIsAuthenticated(authStatus === 'true');
      } catch (error) {
        console.error('Error checking status:', error);
        setOnboardingComplete(false);
        setIsAuthenticated(false);
      }
    };

    checkStatus();

    const interval = setInterval(checkStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (languageLoading || onboardingComplete === null || isAuthenticated === null) return;

    const currentRoute = segments[0];
    console.log('Navigation check:', { onboardingComplete, isAuthenticated, currentRoute });

    if (!onboardingComplete && currentRoute !== 'onboarding') {
      console.log('Navigating to onboarding');
      router.replace('/onboarding');
    } else if (onboardingComplete && !isAuthenticated && currentRoute !== 'auth') {
      console.log('Navigating to auth');
      router.replace('/auth');
    } else if (onboardingComplete && isAuthenticated && (currentRoute === 'onboarding' || currentRoute === 'auth')) {
      console.log('Navigating to home');
      router.replace('/(tabs)/(home)');
    }
  }, [onboardingComplete, isAuthenticated, segments, languageLoading]);

  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-habit" options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen name="subscription" options={{ headerShown: false, presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <SubscriptionProvider>
          <HabitProvider>
            <GestureHandlerRootView>
              <RootLayoutNav />
            </GestureHandlerRootView>
          </HabitProvider>
        </SubscriptionProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
