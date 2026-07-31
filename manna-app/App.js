import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';

import { supabase } from './src/supabaseClient';
import AppNavigator, { navigationRef } from './src/navigation/AppNavigator';
import {
  configureNotificationHandler,
  requestNotificationPermissions,
} from './src/services/notificationService';

configureNotificationHandler();

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [initialUserId, setInitialUserId] = useState(null);

  // A ref, not state, so the notification-tap listener below always reads
  // the latest logged-in user without needing to re-register the listener
  // (and without going stale inside its closure).
  const userIdRef = useRef(null);

  useEffect(() => {
    // Restore whatever session Supabase already persisted to AsyncStorage,
    // so a returning user lands on Home instead of being forced to log in
    // again every time the app is opened.
    supabase.auth.getSession().then(({ data }) => {
      const userId = data.session?.user?.id ?? null;
      userIdRef.current = userId;
      setInitialUserId(userId);
      setInitialRoute(userId ? 'Home' : 'Login');
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      userIdRef.current = session?.user?.id ?? null;
    });

    requestNotificationPermissions();

    // Tapping an alarm notification (app closed, backgrounded, or open)
    // brings the user to Home, where both altars are one tap away.
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(() => {
      if (navigationRef.isReady() && userIdRef.current) {
        navigationRef.navigate('Home', { userId: userIdRef.current });
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
      Notifications.removeNotificationSubscription(responseSubscription);
    };
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#FFD700" size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator initialRoute={initialRoute} initialUserId={initialUserId} />
    </>
  );
}