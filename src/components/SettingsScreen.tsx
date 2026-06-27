/**
 * SettingsScreen — 设置页
 * 统—国风深朱红配色
 */
import React, { useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Switch, useColorScheme, Alert,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from './navigation/AppNavigator';
import { useSettingsStore } from '../store/settingsStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const D = '#120205';
const P = '#6B0F1A';
const G = '#FFD700';
const PAPER = '#FDF5E6';

export default function SettingsScreen({ navigation }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { deepseek, fontSize, historyEnabled, loaded, updateDeepSeek, load } = useSettingsStore();

  useEffect(() => { load(); }, [load]);

  if (!loaded) {
    return (
      <View style={[styles.container, isDark && styles.containerDark, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: isDark ? G : P, fontSize: 16 }}>加载设置中...</Text>
      </View>
    );
  }

  const handleSave = () => { Alert.alert('已保存', '设置已保存成功'); navigation.goBack(); };

  const testConnection = async () => {
    if (!deepseek.apiKey) { Alert.alert('错误', '请先输入 API Key'); return; }
    try {
      const response = await fetch(`${deepseek.baseUrl}/models`, {
        headers: { Authorization: `Bearer ${deepseek.apiKey}` },
      });
      Alert.alert(response.ok ? '连接成功' : '连接失败', response.ok ? 'API 连接正常' : `HTTP ${response.status}`);
    } catch (err: any) { Alert.alert('连接失败', err.message); }
  };

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      contentContainerStyle={styles.content}
    >
      {/* API 配置 */}
      <Text style={[styles.sectionTitle, isDark && styles.titleDark]}>API 配置</Text>
      <View style={[styles.card, isDark && styles.cardDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>API Key</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={deepseek.apiKey}
          onChangeText={(v) => updateDeepSeek({ apiKey: v })}
          placeholder="sk-xxxxxxxxxxxxxxxx"
          placeholderTextColor="#999"
          secureTextEntry autoCapitalize="none" autoCorrect={false}
        />
        <Text style={[styles.label, isDark && styles.labelDark]}>API 地址</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={deepseek.baseUrl}
          onChangeText={(v) => updateDeepSeek({ baseUrl: v })}
          placeholder="https://api.deepseek.com"
          placeholderTextColor="#999" autoCapitalize="none" autoCorrect={false}
        />
      </View>

      {/* 模型选择 */}
      <Text style={[styles.sectionTitle, isDark && styles.titleDark]}>模型设置</Text>
      <View style={[styles.card, isDark && styles.cardDark]}>
        <Text style={[styles.label, isDark && styles.labelDark]}>模型</Text>
        <View style={styles.chipRow}>
          {(['deepseek-v4-flash', 'deepseek-v4-pro'] as const).map((model) => (
            <TouchableOpacity
              key={model}
              style={[styles.chip, deepseek.model === model && styles.chipActive, isDark && styles.chipDark]}
              onPress={() => updateDeepSeek({ model })}
            >
              <Text style={[styles.chipText, deepseek.model === model && styles.chipTextActive]}>
                {model === 'deepseek-v4-flash' ? 'V4 Flash (快速)' : 'V4 Pro (最强)'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 推理设置 */}
      <Text style={[styles.sectionTitle, isDark && styles.titleDark]}>推理设置</Text>
      <View style={[styles.card, isDark && styles.cardDark]}>
        <View style={styles.switchRow}>
          <Text style={[styles.label, isDark && styles.labelDark]}>深度推理 (Thinking Mode)</Text>
          <Switch
            value={deepseek.thinkingMode}
            onValueChange={(v) => updateDeepSeek({ thinkingMode: v })}
            trackColor={{ false: '#CCC', true: P }}
            thumbColor={deepseek.thinkingMode ? G : '#f4f3f4'}
          />
        </View>
        {deepseek.thinkingMode && (
          <>
            <Text style={[styles.label, isDark && styles.labelDark]}>推理强度</Text>
            <View style={styles.chipRow}>
              {(['low', 'medium', 'high', 'max'] as const).map((effort) => (
                <TouchableOpacity
                  key={effort}
                  style={[styles.chip, deepseek.reasoningEffort === effort && styles.chipActive, isDark && styles.chipDark]}
                  onPress={() => updateDeepSeek({ reasoningEffort: effort })}
                >
                  <Text style={[styles.chipText, deepseek.reasoningEffort === effort && styles.chipTextActive]}>
                    {effort === 'low' ? '低' : effort === 'medium' ? '中' : effort === 'high' ? '高' : '最高'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
        <Text style={[styles.label, isDark && styles.labelDark]}>Temperature</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={String(deepseek.temperature)}
          onChangeText={(v) => { const n = parseFloat(v); if (!isNaN(n) && n >= 0 && n <= 2) updateDeepSeek({ temperature: n }); }}
          keyboardType="decimal-pad" placeholder="0.7" placeholderTextColor="#999"
        />
        <Text style={[styles.label, isDark && styles.labelDark]}>最大 Token</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={String(deepseek.maxTokens)}
          onChangeText={(v) => { const n = parseInt(v); if (!isNaN(n) && n > 0) updateDeepSeek({ maxTokens: n }); }}
          keyboardType="number-pad" placeholder="8192" placeholderTextColor="#999"
        />
      </View>

      {/* 通用设置 */}
      <Text style={[styles.sectionTitle, isDark && styles.titleDark]}>通用设置</Text>
      <View style={[styles.card, isDark && styles.cardDark]}>
        <View style={styles.switchRow}>
          <Text style={[styles.label, isDark && styles.labelDark]}>保存聊天记录</Text>
          <Switch
            value={historyEnabled}
            onValueChange={(v) => {
              useSettingsStore.setState({ historyEnabled: v });
              useSettingsStore.getState().save();
            }}
            trackColor={{ false: '#CCC', true: P }}
            thumbColor={historyEnabled ? G : '#f4f3f4'}
          />
        </View>
      </View>

      {/* 按钮 */}
      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.testBtn} onPress={testConnection}>
          <Text style={styles.testBtnText}>测试连接</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>保存设置</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.version, isDark && styles.versionDark]}>太卜 AI v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAPER },
  containerDark: { backgroundColor: D },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: P, marginTop: 16, marginBottom: 8, marginLeft: 4 },
  titleDark: { color: G },
  card: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    borderLeftWidth: 3, borderLeftColor: P,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 3, elevation: 2, marginBottom: 4,
  },
  cardDark: { backgroundColor: '#1A0A02', borderLeftColor: G },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 12, marginBottom: 4 },
  labelDark: { color: '#C8A882' },
  input: {
    borderWidth: 1, borderColor: '#D4C5B5', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#333', backgroundColor: PAPER,
  },
  inputDark: { backgroundColor: '#1A0A02', borderColor: '#4A3520', color: '#E8D5C0' },
  chipRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  chip: {
    flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center',
    backgroundColor: '#F0E6D6', borderWidth: 1, borderColor: '#D4C5B5',
  },
  chipDark: { backgroundColor: '#1A0A02', borderColor: '#4A3520' },
  chipActive: { backgroundColor: P, borderColor: G },
  chipText: { fontSize: 13, color: P, fontWeight: '600' },
  chipTextActive: { color: G },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 4 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  testBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: P,
  },
  testBtnText: { color: P, fontSize: 16, fontWeight: '600' },
  saveBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center',
    backgroundColor: P,
  },
  saveBtnText: { color: G, fontSize: 16, fontWeight: '600' },
  version: { textAlign: 'center', color: '#CCC', marginTop: 32, fontSize: 12 },
  versionDark: { color: '#4A3520' },
});
