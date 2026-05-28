import '@app/shared/lib/polyfills';
import { Stack, useRouter, useSegments } from 'expo-router';
import { JSX, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useUnit } from 'effector-react';

import { ThemeProvider, useTheme } from '@app/shared/theme';
import { profileStore } from '@app/entities/user-profile';
import { dayStore } from '@app/entities/nutrition-day';
import { settingsModel } from '@app/features/ai-settings';

const RootNavigation = (): JSX.Element => {
  const { isDark, colors } = useTheme();
  const router = useRouter();
  const segments = useSegments();

  const { profile, isProfileLoaded } = useUnit({
    profile: profileStore.$profile,
    isProfileLoaded: profileStore.$isProfileLoaded,
  });

  useEffect(() => {
    profileStore.profileLoaded();
    dayStore.daysLoaded();
    settingsModel.settingsLoaded();
  }, []);

  useEffect(() => {
    if (!isProfileLoaded) {
      return;
    }
    const inOnboarding = segments[0] === 'onboarding';
    if (!profile && !inOnboarding) {
      router.replace('/onboarding');
    } else if (profile && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [profile, isProfileLoaded, segments, router]);

  if (!isProfileLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgPrimary }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.headerBg },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.bgPrimary },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="day/[date]" options={{ title: 'История дня' }} />
      </Stack>
    </>
  );
};

export default function RootLayout(): JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <RootNavigation />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
