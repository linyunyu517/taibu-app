/**
 * MessageBubble — 消息气泡
 * 淡入动画 + 深朱红装饰条 + 角色标识焕新
 */
import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, useColorScheme, Platform,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, Easing,
} from 'react-native-reanimated';
import type { ChatMessage } from '../types';
import { ThinkingBlock } from './ThinkingBlock';
import { ToolCallBlock } from './ToolCallBlock';
import { ShareButton } from './ShareButton';

interface Props { message: ChatMessage }

export function MessageBubble({ message }: Props) {
  const isDark = useColorScheme() === 'dark';
  const isUser = message.role === 'user';
  const isTool = message.role === 'tool';
  const isAssistant = message.role === 'assistant';

  // 淡入动画
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(10);
  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) });
    translateY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
        isTool && styles.toolContainer,
        animatedStyle,
      ]}
    >
      {/* AI/工具头像 */}
      {!isUser && (
        <View style={[styles.avatar, isTool ? styles.toolAvatar : styles.aiAvatar]}>
          <Text style={styles.avatarText}>{isTool ? '⚙' : '☰'}</Text>
        </View>
      )}

      {/* 气泡 */}
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.assistantBubble,
          isTool && styles.toolBubble,
          isDark && !isUser && styles.bubbleDark,
        ]}
      >
        {/* thinking */}
        {isAssistant && message.reasoningContent && (
          <ThinkingBlock content={message.reasoningContent} isStreaming={!!message.isStreaming} />
        )}

        {/* 内容 */}
        {message.content ? (
          <Text
            style={[
              styles.text,
              isUser ? styles.userText : styles.assistantText,
              isTool && styles.toolText,
              isDark && !isUser && styles.textDark,
            ]}
            selectable
          >
            {message.content}
          </Text>
        ) : null}

        {/* tool_calls */}
        {isAssistant && message.toolCalls?.length ? (
          <ToolCallBlock toolCalls={message.toolCalls} />
        ) : null}

        {/* 工具名标签 */}
        {isTool && message.toolName && (
          <View style={styles.toolTag}>
            <Text style={styles.toolTagText}>{message.toolName}</Text>
          </View>
        )}

        {/* 分享/复制 */}
        {isAssistant && !message.isStreaming && message.content && (
          <ShareButton message={message} />
        )}

        {/* streaming 指示器 */}
        {message.isStreaming && (
          <View style={styles.streamingRow}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={[styles.streamDot, { opacity: 1 - i * 0.25 }]} />
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const P = '#6B0F1A';
const G = '#FFD700';
const D = '#120205';
const PAPER = '#FDF5E6';

const styles = StyleSheet.create({
  container: { flexDirection: 'row', marginVertical: 5, alignItems: 'flex-start' },
  userContainer: { justifyContent: 'flex-end' },
  assistantContainer: { justifyContent: 'flex-start' },
  toolContainer: { justifyContent: 'flex-start', opacity: 0.85 },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginRight: 8, marginTop: 4,
  },
  aiAvatar: { backgroundColor: P },
  toolAvatar: { backgroundColor: '#4A3520' },
  avatarText: { fontSize: 14 },
  bubble: { maxWidth: '80%', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble: { backgroundColor: P, borderBottomRightRadius: 4 },
  assistantBubble: {
    backgroundColor: PAPER,
    borderBottomLeftRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: P,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  toolBubble: {
    backgroundColor: D, borderLeftWidth: 3, borderLeftColor: G,
  },
  bubbleDark: { backgroundColor: '#1A0A02' },
  text: { fontSize: 15, lineHeight: 22 },
  userText: { color: G },
  assistantText: { color: '#333' },
  toolText: {
    color: '#C8A882', fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  textDark: { color: '#E8D5C0' },
  toolTag: {
    alignSelf: 'flex-start', backgroundColor: '#4A3520', borderRadius: 4,
    paddingHorizontal: 8, paddingVertical: 2, marginTop: 6,
  },
  toolTagText: { color: G, fontSize: 11, fontWeight: '600' },
  streamingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 3 },
  streamDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: '#C8A882',
  },
});
