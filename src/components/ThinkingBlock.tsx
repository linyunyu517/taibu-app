/**
 * ThinkingBlock — AI 思考过程（折叠/展开）
 * 国风暗红配色 + 动画思考指示器
 */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing,
} from 'react-native-reanimated';

interface Props { content: string; isStreaming?: boolean }

export function ThinkingBlock({ content, isStreaming }: Props) {
  const isDark = useColorScheme() === 'dark';
  const [expanded, setExpanded] = useState(false);
  const dotOpacity = useSharedValue(0.3);

  React.useEffect(() => {
    if (isStreaming) {
      dotOpacity.value = withRepeat(
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        -1, true,
      );
    }
  }, [isStreaming]);

  const dotAnim = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  if (!content) return null;

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <TouchableOpacity style={styles.header} onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
        <View style={styles.headerLeft}>
          {isStreaming ? (
            <Animated.View style={[styles.thinkingDot, dotAnim]} />
          ) : (
            <Text style={styles.thinkingIcon}>🧠</Text>
          )}
          <Text style={[styles.headerText, isDark && styles.textDark]}>
            {isStreaming ? '思考中...' : 'AI 推理过程'}
          </Text>
        </View>
        <Text style={[styles.toggleIcon, isDark && styles.textDark]}>
          {expanded ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>
      {expanded && (
        <Text style={[styles.content, isDark && styles.contentDark]} selectable>
          {content}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(107,15,26,0.06)',
    borderRadius: 8, marginBottom: 8,
    borderLeftWidth: 3, borderLeftColor: '#6B0F1A', overflow: 'hidden',
  },
  containerDark: { backgroundColor: 'rgba(255,215,0,0.06)', borderLeftColor: '#FFD700' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 6,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  thinkingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#6B0F1A' },
  thinkingIcon: { fontSize: 12 },
  headerText: { fontSize: 12, color: '#6B0F1A', fontWeight: '600' },
  textDark: { color: '#C8A882' },
  toggleIcon: { fontSize: 10, color: '#6B0F1A' },
  content: {
    paddingHorizontal: 10, paddingBottom: 8,
    fontSize: 13, color: '#555', lineHeight: 18,
    fontFamily: 'monospace',
  },
  contentDark: { color: '#A08060' },
});
