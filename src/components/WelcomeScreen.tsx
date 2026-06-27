/**
 * WelcomeScreen — 国风欢迎页
 * 深朱红渐变背景 + 动画徽标 + 金光点缀
 */
import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from './navigation/AppNavigator';
import { useSettingsStore } from '../store/settingsStore';
import { AnimatedLogo } from './AnimatedLogo';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: Props) {
  const { deepseek, loaded } = useSettingsStore();
  const hasApiKey = !!deepseek.apiKey;

  if (!loaded) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#120205" />
        <Text style={{ color: '#FFD700', fontSize: 16 }}>加载中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#120205" />

      {/* 背景光晕 */}
      <View style={styles.bgGlow1} />
      <View style={styles.bgGlow2} />
      <View style={styles.bgPattern} />

      {/* 动画徽标 */}
      <View style={styles.logoSection}>
        <AnimatedLogo />
        <Text style={styles.subtitle}>AI 命理咨询</Text>
      </View>

      {/* 描述 */}
      <View style={styles.descSection}>
        <Text style={styles.descText}>
          融合 15 种传统术数{'\n'}搭载 DeepSeek 深度推理
        </Text>
      </View>

      {/* 功能列表 */}
      <View style={styles.featuresContainer}>
        {[
          { icon: '☰', text: '八字命理 · 紫微斗数 · 六爻占卜' },
          { icon: '☷', text: '梅花易数 · 奇门遁甲 · 大六壬' },
          { icon: '☯', text: 'AI 深度解读 · 多工具交叉印证' },
        ].map((feat, i) => (
          <View key={i} style={styles.featureRow}>
            <Text style={styles.featureIcon}>{feat.icon}</Text>
            <View style={styles.featureDivider} />
            <Text style={styles.featureText}>{feat.text}</Text>
          </View>
        ))}
      </View>

      {/* 按钮 */}
      <View style={styles.buttonContainer}>
        {!hasApiKey ? (
          <>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>配置 API Key</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('Chat')}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>先看看</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Chat')}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>开始咨询</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 底部 */}
      <View style={styles.footerSection}>
        <View style={styles.footerLine} />
        <Text style={styles.footerText}>知命不认命 · 善用其术</Text>
        <View style={styles.footerLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#120205',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  bgGlow1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(107,15,26,0.4)',
  },
  bgGlow2: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(139,0,0,0.3)',
  },
  bgPattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.03,
    backgroundColor: '#FFD700',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  subtitle: {
    fontSize: 18,
    color: '#DAA520',
    marginTop: 2,
    letterSpacing: 6,
    fontWeight: '300',
  },
  descSection: { marginBottom: 28 },
  descText: {
    fontSize: 15,
    color: '#C8A882',
    textAlign: 'center',
    lineHeight: 24,
    letterSpacing: 1,
  },
  featuresContainer: { marginBottom: 40, paddingHorizontal: 16 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,215,0,0.04)',
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(255,215,0,0.3)',
  },
  featureIcon: { fontSize: 16, color: '#FFD700', width: 24, textAlign: 'center' },
  featureDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,215,0,0.2)',
    marginHorizontal: 10,
  },
  featureText: { color: '#C8A882', fontSize: 14, letterSpacing: 1 },
  buttonContainer: { width: '100%', gap: 12 },
  primaryButton: {
    backgroundColor: '#6B0F1A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  secondaryButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.4)',
  },
  secondaryButtonText: { color: '#DAA520', fontSize: 16, letterSpacing: 2 },
  footerSection: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerLine: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(255,215,0,0.3)',
  },
  footerText: {
    color: 'rgba(218,165,32,0.5)',
    fontSize: 12,
    letterSpacing: 3,
  },
});
