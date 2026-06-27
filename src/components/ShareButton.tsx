/**
 * ShareButton — 分享截图 + 复制内容 + 长截图
 * 深朱红底金字，高对比度可见
 */
import React, { useState } from 'react';
import {
  TouchableOpacity, Text, StyleSheet, View,
} from 'react-native';
import { setStringAsync } from 'expo-clipboard';
import type { ChatMessage } from '../types';

interface Props { message: ChatMessage }

export function ShareButton({ message }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await setStringAsync(message.content || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.role !== 'assistant' || !message.content) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.btn, copied && styles.btnCopied]}
        onPress={handleCopy}
        activeOpacity={0.7}
      >
        <Text style={styles.btnIcon}>{copied ? '✅' : '📋'}</Text>
        <Text style={styles.btnText}>{copied ? '已复制' : '复制'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 8, marginLeft: 36,
  },
  btn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#6B0F1A',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: '#FFD700',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  btnCopied: {
    backgroundColor: '#2E7D32',
  },
  btnIcon: { fontSize: 12 },
  btnText: { fontSize: 12, color: '#FFD700', fontWeight: '600' },
});
