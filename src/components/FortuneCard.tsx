/**
 * FortuneCard — 国风截图分享卡片
 * 朱红+金色，祥云纹装饰
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { ChatMessage } from '../types';

interface Props { message: ChatMessage; style?: any }

export function FortuneCard({ message, style }: Props) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.card, style]}>
      {/* 顶部祥云纹 */}
      <View style={styles.topBorder} />
      <View style={styles.headerRow}>
        <Text style={styles.headerDeco}>☷</Text>
        <Text style={styles.headerTitle}>太卜 AI</Text>
        <Text style={styles.headerDeco}>☰</Text>
      </View>
      <View style={styles.divider} />

      {/* 内容 */}
      <View style={styles.contentArea}>
        {isUser ? (
          <>
            <Text style={styles.questionLabel}>问：</Text>
            <Text style={styles.questionText}>{message.content}</Text>
          </>
        ) : (
          <>
            {message.reasoningContent && (
              <View style={styles.thinkingSection}>
                <Text style={styles.thinkingLabel}>— 思辨 —</Text>
                <Text style={styles.thinkingText} numberOfLines={8}>{message.reasoningContent}</Text>
              </View>
            )}
            <View style={[styles.answerSection, message.reasoningContent && styles.answerWithThinking]}>
              <Text style={styles.answerLabel}>— 解惑 —</Text>
              <Text style={styles.answerText} numberOfLines={20}>{message.content}</Text>
            </View>
          </>
        )}
      </View>

      {/* 底部 */}
      <View style={styles.divider} />
      <View style={styles.footerRow}>
        <View style={styles.footerLine} />
        <Text style={styles.footerText}>知命不认命 · 善用其术</Text>
        <View style={styles.footerLine} />
      </View>
      <View style={styles.bottomBorder} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 360,
    backgroundColor: '#FDF2E9',
    borderRadius: 16,
    padding: 24,
    borderWidth: 2,
    borderColor: '#8B0000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  topBorder: {
    height: 4,
    backgroundColor: '#8B0000',
    borderRadius: 2,
    marginBottom: 16,
  },
  bottomBorder: {
    height: 4,
    backgroundColor: '#8B0000',
    borderRadius: 2,
    marginTop: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  headerDeco: { fontSize: 18, color: '#8B0000', opacity: 0.5 },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#8B0000',
    letterSpacing: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#D4A574',
    marginVertical: 12,
  },
  contentArea: { minHeight: 100 },
  questionLabel: { fontSize: 16, fontWeight: 'bold', color: '#8B0000', marginBottom: 4 },
  questionText: { fontSize: 16, color: '#333', lineHeight: 24 },
  thinkingSection: {
    backgroundColor: '#FFF5EB', borderRadius: 8, padding: 12, marginBottom: 12,
    borderLeftWidth: 3, borderLeftColor: '#8B4513',
  },
  thinkingLabel: { fontSize: 12, color: '#8B4513', fontWeight: '600', marginBottom: 4, letterSpacing: 2, textAlign: 'center' },
  thinkingText: { fontSize: 13, color: '#666', lineHeight: 18, fontStyle: 'italic' },
  answerSection: { padding: 4 },
  answerWithThinking: { borderTopWidth: 1, borderTopColor: '#E8D5C0', paddingTop: 12 },
  answerLabel: { fontSize: 12, color: '#8B0000', fontWeight: '600', marginBottom: 6, letterSpacing: 2, textAlign: 'center' },
  answerText: { fontSize: 15, color: '#333', lineHeight: 24 },
  footerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  footerLine: { width: 30, height: 1, backgroundColor: '#D4A574' },
  footerText: { textAlign: 'center', color: '#8B4513', fontSize: 12, letterSpacing: 3 },
});
