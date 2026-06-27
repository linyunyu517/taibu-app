import React, { useEffect, useRef } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator, { RootStackParamList } from './src/components/navigation/AppNavigator';
import { useSettingsStore } from './src/store/settingsStore';
import { useChatStore } from './src/store/chatStore';
import { NavigationContainerRef } from '@react-navigation/native';

export default function App() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const loadSettings = useSettingsStore((s) => s.load);
  const loadHistory = useChatStore((s) => s.loadHistory);
  const isUnlocked = useSettingsStore((s) => s.isUnlocked);
  const loaded = useSettingsStore((s) => s.loaded);
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);

  useEffect(() => {
    loadSettings();
    loadHistory();
  }, [loadSettings, loadHistory]);

  // 启动后检查激活状态
  useEffect(() => {
    if (loaded && !isUnlocked) {
      const timer = setTimeout(() => {
        navigationRef.current?.navigate('Activation');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loaded, isUnlocked]);

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="light-content"
        backgroundColor={isDark ? '#120205' : '#6B0F1A'}
      />
      <AppNavigator navigationRef={navigationRef} />
    </SafeAreaProvider>
  );
}
