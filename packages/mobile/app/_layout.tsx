import { useCallback, useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import * as Sentry from "@sentry/react-native";
import { AuthProvider, useAuthContext } from "@/src/providers/AuthProvider";
import { OnboardingSlider } from "@/src/components/OnboardingSlider";
import { AppSplash } from "@/src/components/AppSplash";

SplashScreen.preventAutoHideAsync();

const ONBOARDING_KEY = "@onboarding_complete";

// Initialise Sentry only in production EAS builds where the DSN env var is set.
if (process.env.EXPO_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}

function RootNavigator() {
  const { isLoading } = useAuthContext();

  const [fontsLoaded] = useFonts({ ...Ionicons.font });

  // null = not yet checked; false = not done; true = done
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    // Dismiss the native splash immediately so our custom AppSplash takes over.
    // The native splash only covers the JS-bundle load time; everything after
    // that is handled by <AppSplash />.
    void SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then((val) => {
      setOnboardingDone(val === "true");
    });
  }, []);

  // Enforce a minimum splash duration so the screen is actually visible
  const [minDelayDone, setMinDelayDone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMinDelayDone(true), 3000);
    return () => clearTimeout(t);
  }, []);

  const ready = !isLoading && fontsLoaded && onboardingDone !== null && minDelayDone;

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    setOnboardingDone(true);
  }, []);

  // Show our custom animated splash while initialising
  if (!ready) return <AppSplash />;

  // Show onboarding slider on first launch
  if (!onboardingDone) {
    return <OnboardingSlider onComplete={() => void completeOnboarding()} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
      <Toast />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
