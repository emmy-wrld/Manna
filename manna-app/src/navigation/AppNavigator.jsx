import React from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import RegistrationScreen from '../screens/RegistrationScreen';
import HomeScreen from '../screens/HomeScreen';
import FamilyAltarScreen from '../screens/FamilyAltarScreen';
import QuietTimeChamber from '../screens/QuietTimeChamber';
import AlarmSettingsScreen from '../screens/AlarmSettingsScreen';

const Stack = createNativeStackNavigator();

// Exported so App.js can navigate imperatively from outside any screen
// component — specifically, from the notification-tap handler.
export const navigationRef = createNavigationContainerRef();

export default function AppNavigator({ initialRoute = 'Login', initialUserId = null }) {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerStyle: { backgroundColor: '#0B0B0C' },
          headerTintColor: '#FFD700',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#0B0B0C' },
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Registration"
          component={RegistrationScreen}
          options={{ title: 'Create Your Altar' }}
        />
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          initialParams={initialRoute === 'Home' ? { userId: initialUserId } : undefined}
          options={{ title: 'Manna', headerBackVisible: false }}
        />
        <Stack.Screen
          name="FamilyAltar"
          component={FamilyAltarScreen}
          options={{ title: 'Family Morning Altar' }}
        />
        <Stack.Screen
          name="QuietTime"
          component={QuietTimeChamber}
          options={{ title: 'Secret Place' }}
        />
        <Stack.Screen
          name="AlarmSettings"
          component={AlarmSettingsScreen}
          options={{ title: 'Habit Anchors' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}