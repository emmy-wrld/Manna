import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import RegistrationScreen from '../screens/RegistrationScreen';
import HomeScreen from '../screens/HomeScreen';
import FamilyAltarScreen from '../screens/FamilyAltarScreen';
import QuietTimeChamber from '../screens/QuietTimeChamber';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}