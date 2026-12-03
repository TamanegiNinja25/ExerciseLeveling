import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Platform, View } from 'react-native';
import { msUntilMidnight } from '@/engine/dates';
import { scheduleReminders } from '@/notifications';
import { useGame, waitForHydration } from '@/store/useGame';
import { colors } from '@/theme';
import { syncScore } from '@/leaderboard';
import { reconcileTracking, usePassiveSteps } from '@/tracking'; // also registers the background GPS task
import { checkForUpdates } from '@/updates';

const navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, border: colors.border, primary: colors.primary },
};

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  // Load persisted state, then close out any days that ended while the app was away.
  useEffect(() => {
    waitForHydration().then(() => {
      useGame.getState().runRollover();
      setReady(true);
    });
  }, []);

  // Re-evaluate when returning to the foreground and exactly at midnight.
  useEffect(() => {
    if (!ready) return;
    void checkForUpdates();
    void reconcileTracking();
    void syncScore();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        useGame.getState().runRollover();
        void checkForUpdates(); // throttled to once every 6 hours
        void syncScore(); // leaderboard, throttled to every 10 minutes
      }
    });
    // Tapping an "update available" notification opens the release page.
    const tapSub = Platform.OS === 'web' ? null : Notifications.addNotificationResponseReceivedListener((r) => {
      const data = r.notification.request.content.data as { kind?: string; url?: string } | undefined;
      if (data?.kind === 'update' && data.url) void Linking.openURL(data.url);
    });
    let timer: ReturnType<typeof setTimeout>;
    const armMidnight = () => {
      timer = setTimeout(() => {
        useGame.getState().runRollover();
        armMidnight();
      }, msUntilMidnight() + 1000);
    };
    armMidnight();
    return () => {
      sub.remove();
      tapSub?.remove();
      clearTimeout(timer);
    };
  }, [ready]);

  // Keep scheduled reminders in sync with profile + settings.
  const profile = useGame((s) => s.profile);
  const settings = useGame((s) => s.settings);
  usePassiveSteps(ready && !!settings.autoActivity);
  useEffect(() => {
    if (!ready || !profile) return;
    void scheduleReminders({
      enabled: settings.notifications,
      eveningWarning: settings.eveningWarning,
      hour: profile.reminderHour,
      minute: profile.reminderMinute,
      name: profile.name,
    });
  }, [ready, profile?.reminderHour, profile?.reminderMinute, profile?.name, settings.notifications, settings.eveningWarning]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="workout/[id]" options={{ title: 'Workout' }} />
        <Stack.Screen name="day/[date]" options={{ title: 'Day Report' }} />
        <Stack.Screen name="progress" options={{ title: 'Progress' }} />
        <Stack.Screen name="achievements" options={{ title: 'Achievements & Titles' }} />
        <Stack.Screen name="settings" options={{ title: 'Profile & Settings' }} />
        <Stack.Screen name="messages" options={{ title: 'System Log' }} />
        <Stack.Screen name="exercise/[id]" options={{ title: 'Tutorial' }} />
        <Stack.Screen name="weekly" options={{ title: 'Weekly Updates' }} />
        <Stack.Screen name="leaderboard" options={{ title: 'Leaderboard' }} />
        <Stack.Screen name="track" options={{ title: 'Walk / Run Tracker' }} />
      </Stack>
    </ThemeProvider>
  );
}
