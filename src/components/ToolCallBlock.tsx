/**
 * ToolCallBlock — 工具调用展示
 * 按工具类型显示不同图标
 */
import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import type { ToolCall } from '../types';

interface Props { toolCalls: ToolCall[] }

const TOOL_ICONS: Record<string, string> = {
  liuyao: '🔮', bazi: '⚖', ziwei: '🌟', meihua: '🏔',
  qimen: '🧭', zhengyi: '☯', taiyi: '🌀', xiaoliuren: '🔢',
  daliuren: '🌊', jiegua: '📖', chouqian: '🎋', fukua: '📿',
  xiangshu: '🔢', bigui: '⚠', qianshi: '👁',
};

export function ToolCallBlock({ toolCalls }: Props) {
  const isDark = useColorScheme() === 'dark';
  if (!toolCalls?.length) return null;

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.header, isDark && styles.textDark]}>调用工具</Text>
      {toolCalls.map((tc, i) => {
        let args: string;
        try { const p = JSON.parse(tc.function.arguments); args = JSON.stringify(p, null, 2); }
        catch { args = tc.function.arguments; }
        const icon = TOOL_ICONS[tc.function.name] || '🔮';
        return (
          <View key={tc.id || i} style={styles.toolItem}>
            <View style={styles.nameRow}>
              <Text style={styles.toolIcon}>{icon}</Text>
              <Text style={[styles.toolName, isDark && styles.toolNameDark]}>
                {tc.function.name}
              </Text>
            </View>
            <Text style={[styles.args, isDark && styles.argsDark]} numberOfLines={5} selectable>
              {args}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(107,15,26,0.06)', borderRadius: 8, padding: 8, marginTop: 8,
    borderLeftWidth: 3, borderLeftColor: '#6B0F1A',
  },
  containerDark: { backgroundColor: 'rgba(255,215,0,0.06)', borderLeftColor: '#FFD700' },
  header: { fontSize: 12, fontWeight: '600', color: '#6B0F1A', marginBottom: 6 },
  textDark: { color: '#C8A882' },
  toolItem: { marginBottom: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 },
  toolIcon: { fontSize: 14 },
  toolName: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  toolNameDark: { color: '#E8D5C0' },
  args: {
    fontSize: 12, color: '#666', fontFamily: 'monospace',
    backgroundColor: '#FFF', padding: 6, borderRadius: 4,
  },
  argsDark: { backgroundColor: '#0D0D0D', color: '#A08060' },
});
