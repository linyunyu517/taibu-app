/**
 * ChatScreen — 主聊天页
 * 国风深朱红配色 + 空状态 + 消息列表 + 输入区
 */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator,
  useColorScheme,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from './navigation/AppNavigator';
import { useChatStore } from '../store/chatStore';
import { useSettingsStore } from '../store/settingsStore';
import { processUserMessage } from '../services/conversationManager';
import { MessageBubble } from './MessageBubble';
import type { ChatMessage } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;
const SUGGESTIONS = ['看看我的八字', '今天运势如何', '问感情发展', '事业方向建议'];

export default function ChatScreen({ navigation }: Props) {
  const isDark = useColorScheme() === 'dark';
  const [inputText, setInputText] = useState('');
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const messages = useChatStore((s) => s.messages);
  const isProcessing = useChatStore((s) => s.isProcessing);
  const deepseek = useSettingsStore((s) => s.deepseek);
  const hasApiKey = !!deepseek.apiKey;

  const scrollToBottom = useCallback((animated = true) => {
    flatListRef.current?.scrollToEnd({ animated });
  }, []);

  useEffect(() => {
    if (messages.length > 0) scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isProcessing) return;
    if (!hasApiKey) { navigation.navigate('Settings'); return; }
    setInputText('');
    await processUserMessage(text, deepseek);
  }, [inputText, isProcessing, hasApiKey, deepseek, navigation]);

  const handleClear = useCallback(() => {
    useChatStore.getState().clearMessages();
  }, []);

  const renderMessage = useCallback(({ item }: { item: ChatMessage }) => (
    <MessageBubble message={item} />
  ), []);

  const handleScroll = useCallback((event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    setShowScrollBtn(contentSize.height - contentOffset.y - layoutMeasurement.height > 200);
  }, []);

  return (
    <KeyboardAvoidingView
      style={[styles.container, isDark && styles.containerDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* 顶部状态栏 — 深朱红渐变 */}
      <View style={[styles.statusBar, isDark && styles.statusBarDark]}>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, isProcessing ? styles.statusActive : styles.statusIdle]} />
          <Text style={styles.statusText}>
            {isProcessing ? 'AI 思考中...' : hasApiKey ? '已就绪' : '未配置 API'}
          </Text>
        </View>
        <View style={styles.statusRight}>
          <TouchableOpacity onPress={handleClear} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>🗑</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>⚙</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 消息列表 */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        onScroll={handleScroll}
        scrollEventThrottle={100}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>☰</Text>
            <Text style={styles.emptyTitle}>太卜 AI</Text>
            <Text style={styles.emptySubtitle}>
              问我任何问题…{'\n'}关于命运、事业、感情、财运
            </Text>
            <View style={styles.suggestionContainer}>
              {SUGGESTIONS.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.suggestionChip, isDark && styles.suggestionChipDark]}
                  onPress={() => setInputText(s)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.suggestionText, isDark && styles.suggestionTextDark]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
      />

      {/* 滚动到底按钮 */}
      {showScrollBtn && (
        <TouchableOpacity style={styles.scrollBtn} onPress={() => scrollToBottom()}>
          <Text style={styles.scrollBtnText}>↓</Text>
        </TouchableOpacity>
      )}

      {/* 底部输入区 */}
      <View style={[styles.inputContainer, isDark && styles.inputContainerDark]}>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={inputText}
          onChangeText={setInputText}
          placeholder={hasApiKey ? '输入你的问题...' : '请先配置 API Key'}
          placeholderTextColor={isDark ? 'rgba(200,168,130,0.4)' : 'rgba(0,0,0,0.3)'}
          multiline
          maxLength={2000}
          editable={!isProcessing}
          onSubmitEditing={handleSend}
          blurOnSubmit
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || isProcessing) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#120205" size="small" />
          ) : (
            <Text style={styles.sendBtnText}>发</Text>
          )}
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  );
}

const DARK = '#120205';
const PRIMARY = '#6B0F1A';
const GOLD = '#FFD700';
const GOLD_LIGHT = '#DAA520';
const PAPER = '#FDF5E6';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PAPER },
  containerDark: { backgroundColor: DARK },

  /* 状态栏 */
  statusBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: PRIMARY,
    borderBottomWidth: 1, borderBottomColor: GOLD,
  },
  statusBarDark: { backgroundColor: '#0D0406' },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 7, height: 7, borderRadius: 3.5, marginRight: 6 },
  statusActive: { backgroundColor: '#4CAF50' },
  statusIdle: { backgroundColor: 'rgba(255,255,255,0.4)' },
  statusText: { fontSize: 12, color: GOLD, fontWeight: '500' },
  statusRight: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 2 },
  iconBtnText: { fontSize: 16 },

  /* 空状态 */
  messageList: { paddingHorizontal: 12, paddingVertical: 8, flexGrow: 1 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, color: GOLD_LIGHT, marginBottom: 12, opacity: 0.6 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: PRIMARY, marginBottom: 8, letterSpacing: 4 },
  emptySubtitle: {
    fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 22,
    marginBottom: 32, letterSpacing: 1,
  },
  suggestionContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  suggestionChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    backgroundColor: '#F0E6D6', borderWidth: 1, borderColor: '#D4C5B5',
  },
  suggestionChipDark: { backgroundColor: '#1A0A02', borderColor: '#4A3520' },
  suggestionText: { fontSize: 14, color: PRIMARY, fontWeight: '500' },
  suggestionTextDark: { color: '#C8A882' },

  /* 滚动按钮 */
  scrollBtn: {
    position: 'absolute', bottom: 80, right: 16,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
    borderWidth: 1, borderColor: GOLD,
  },
  scrollBtnText: { color: GOLD, fontSize: 18, fontWeight: 'bold' },

  /* 输入区 */
  inputContainer: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: PAPER, borderTopWidth: 1, borderTopColor: '#D4C5B5',
  },
  inputContainerDark: { backgroundColor: DARK, borderTopColor: '#4A3520' },
  input: {
    flex: 1, minHeight: 42, maxHeight: 100, borderRadius: 21,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: 15,
    backgroundColor: '#F0E6D6', color: '#333', marginRight: 8,
    borderWidth: 1, borderColor: '#D4C5B5',
  },
  inputDark: { backgroundColor: '#1A0A02', borderColor: '#4A3520', color: '#E8D5C0' },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: GOLD, justifyContent: 'center', alignItems: 'center',
    shadowColor: GOLD, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 3,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { fontSize: 18, color: DARK, fontWeight: 'bold' },
});
