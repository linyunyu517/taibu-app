import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, StatusBar, ScrollView,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from './navigation/AppNavigator';
import { getDeviceFingerprint, verifyAndUnlock } from '../services/license';
import { useSettingsStore } from '../store/settingsStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Activation'>;

export default function ActivationScreen({ navigation }: Props) {
  const [fingerprint, setFingerprint] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'loading' | 'input' | 'verifying' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const unlock = useSettingsStore((s) => s.unlock);

  // 加载设备指纹
  useEffect(() => {
    (async () => {
      const fp = await getDeviceFingerprint();
      setFingerprint(fp);
      setStatus('input');
    })();
  }, []);

  const handleActivate = useCallback(async () => {
    if (!code.trim()) return;
    setStatus('verifying');
    setErrorMsg('');

    const result = await verifyAndUnlock(code.trim());

    if (result.valid) {
      await unlock();
      setStatus('success');
      // 成功后跳转到欢迎页
      setTimeout(() => {
        navigation.replace('Welcome');
      }, 1500);
    } else {
      setStatus('error');
      setErrorMsg(result.error || '激活失败，请检查激活码是否正确');
    }
  }, [code, navigation, unlock]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar barStyle="light-content" backgroundColor="#120205" />

      {/* 顶部卷轴装饰 */}
      <View style={styles.rollTop} />
      <View style={styles.rollDot} />

      {/* 标题 */}
      <View style={styles.headerSection}>
        <Text style={styles.title}>太 卜</Text>
        <Text style={styles.subtitle}>设备激活</Text>
      </View>

      {status === 'loading' ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color="#FFD700" size="large" />
          <Text style={styles.loadingText}>正在获取设备信息...</Text>
        </View>
      ) : (
        <>
          {/* 设备指纹 */}
          <View style={styles.fingerprintSection}>
            <Text style={styles.fingerprintLabel}>设备指纹</Text>
            <View style={styles.fingerprintBox}>
              <Text style={styles.fingerprintText} selectable>
                {fingerprint}
              </Text>
            </View>
            <Text style={styles.fingerprintHint}>
              请将此设备指纹发送给开发者获取激活码
            </Text>
          </View>

          {/* 激活码输入 */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>输入激活码</Text>
            <TextInput
              style={styles.input}
              value={code}
              onChangeText={setCode}
              placeholder="粘贴激活码..."
              placeholderTextColor="#666"
              multiline
              numberOfLines={3}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* 状态反馈 */}
          {status === 'verifying' && (
            <View style={styles.statusBox}>
              <ActivityIndicator color="#FFD700" size="small" />
              <Text style={styles.statusText}>正在验证激活码...</Text>
            </View>
          )}

          {status === 'success' && (
            <View style={[styles.statusBox, styles.successBox]}>
              <Text style={styles.successIcon}>✓</Text>
              <Text style={styles.successText}>激活成功！即将进入...</Text>
            </View>
          )}

          {status === 'error' && (
            <View style={[styles.statusBox, styles.errorBox]}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* 激活按钮 */}
          <TouchableOpacity
            style={[
              styles.activateBtn,
              (status === 'verifying' || status === 'success') && styles.activateBtnDisabled,
            ]}
            onPress={handleActivate}
            disabled={status === 'verifying' || status === 'success'}
          >
            <Text style={styles.activateBtnText}>
              {status === 'success' ? '✓ 已激活' : '激 活'}
            </Text>
          </TouchableOpacity>

          {/* 免费试用入口 */}
          <TouchableOpacity
            style={styles.trialBtn}
            onPress={() => navigation.replace('Welcome')}
          >
            <Text style={styles.trialBtnText}>先免费试用</Text>
          </TouchableOpacity>

          {/* 底部说明 */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>关于激活</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoDot}>✦</Text>
              <Text style={styles.infoText}>激活码绑定设备，无法分享给他人使用</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoDot}>✦</Text>
              <Text style={styles.infoText}>更换设备请联系开发者重新激活</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoDot}>✦</Text>
              <Text style={styles.infoText}>一次激活，永久使用</Text>
            </View>
          </View>
        </>
      )}

      {/* 底部卷轴装饰 */}
      <View style={styles.rollDot} />
      <View style={styles.rollBottom} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0402' },
  content: { padding: 32, alignItems: 'center', minHeight: '100%' },
  rollTop: {
    width: '100%', height: 16,
    backgroundColor: '#6B0F1A', borderRadius: 4,
    marginBottom: 4,
  },
  rollDot: {
    width: 40, height: 4, backgroundColor: '#FFD700', opacity: 0.3,
    borderRadius: 2, marginBottom: 32,
  },
  rollBottom: {
    width: '100%', height: 16,
    backgroundColor: '#6B0F1A', borderRadius: 4,
    marginTop: 32,
  },
  headerSection: { alignItems: 'center', marginBottom: 40 },
  title: {
    fontSize: 36, fontWeight: '900',
    color: '#FFD700', letterSpacing: 10,
    textShadowColor: 'rgba(255,215,0,0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  subtitle: {
    fontSize: 14, color: '#C8A882', letterSpacing: 6,
    marginTop: 4,
  },
  centerBox: { alignItems: 'center', padding: 40 },
  loadingText: { color: '#C8A882', marginTop: 16, fontSize: 14 },
  fingerprintSection: { width: '100%', marginBottom: 24 },
  fingerprintLabel: {
    fontSize: 13, color: '#FFD700', fontWeight: '600',
    letterSpacing: 2, marginBottom: 8,
  },
  fingerprintBox: {
    backgroundColor: '#1A0A02', borderRadius: 8,
    padding: 16, borderWidth: 1, borderColor: '#6B0F1A',
  },
  fingerprintText: {
    fontSize: 18, color: '#D4A574', textAlign: 'center',
    fontFamily: 'monospace', letterSpacing: 3,
  },
  fingerprintHint: {
    fontSize: 12, color: '#666', textAlign: 'center',
    marginTop: 8, lineHeight: 18,
  },
  inputSection: { width: '100%', marginBottom: 16 },
  inputLabel: {
    fontSize: 13, color: '#FFD700', fontWeight: '600',
    letterSpacing: 2, marginBottom: 8,
  },
  input: {
    backgroundColor: '#1A0A02', borderRadius: 8, padding: 16,
    color: '#E8D5C0', fontSize: 13, borderWidth: 1, borderColor: '#6B0F1A',
    minHeight: 80, textAlignVertical: 'top', fontFamily: 'monospace',
  },
  statusBox: {
    width: '100%', padding: 12, borderRadius: 8,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', marginBottom: 16,
  },
  statusText: { color: '#FFD700', fontSize: 14, marginLeft: 8 },
  successBox: { backgroundColor: 'rgba(76,175,80,0.15)', borderWidth: 1, borderColor: '#4CAF50' },
  successIcon: { fontSize: 18, color: '#4CAF50', fontWeight: 'bold' },
  successText: { color: '#4CAF50', fontSize: 14, marginLeft: 8 },
  errorBox: { backgroundColor: 'rgba(244,67,54,0.15)', borderWidth: 1, borderColor: '#F44336' },
  errorText: { color: '#F44336', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  activateBtn: {
    width: '100%', backgroundColor: '#6B0F1A',
    paddingVertical: 16, borderRadius: 10, alignItems: 'center',
    marginBottom: 12,
  },
  activateBtnDisabled: { opacity: 0.5 },
  activateBtnText: { color: '#FFD700', fontSize: 18, fontWeight: '700', letterSpacing: 4 },
  trialBtn: {
    width: '100%', paddingVertical: 12, borderRadius: 10,
    alignItems: 'center', borderWidth: 1, borderColor: '#6B0F1A',
    marginBottom: 32,
  },
  trialBtnText: { color: '#C8A882', fontSize: 14, letterSpacing: 2 },
  infoSection: { width: '100%' },
  infoTitle: {
    fontSize: 13, color: '#C8A882', fontWeight: '600',
    marginBottom: 12, letterSpacing: 2,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  infoDot: { color: '#FFD700', fontSize: 10, marginRight: 8, marginTop: 3 },
  infoText: { color: '#666', fontSize: 12, flex: 1, lineHeight: 18 },
});
