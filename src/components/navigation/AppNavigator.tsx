import React from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import WelcomeScreen from '../WelcomeScreen';
import ChatScreen from '../ChatScreen';
import SettingsScreen from '../SettingsScreen';
import ActivationScreen from '../ActivationScreen';

export type RootStackParamList = {
  Welcome: undefined;
  Chat: undefined;
  Settings: undefined;
  Activation: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const D = '#120205';

interface Props {
  navigationRef?: React.RefObject<NavigationContainerRef<RootStackParamList> | null>;
}

export default function AppNavigator({ navigationRef }: Props) {
  const isDark = useColorScheme() === 'dark';

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerStyle: { backgroundColor: isDark ? D : '#6B0F1A' },
          headerTintColor: '#FFD700',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: isDark ? D : '#FDF5E6' },
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={{ title: '太卜 AI', headerBackTitle: '返回' }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: '设置' }} />
        <Stack.Screen name="Activation" component={ActivationScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
