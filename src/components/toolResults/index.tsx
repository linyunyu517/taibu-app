/**
 * ToolResultCard — 高级国风工具结果卡片
 * 结构化布局 + 颜色区块 + 键值对/卦符/副标题识别
 */
import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import type { ToolResult } from '../../types';

const D = '#120205';
const P = '#6B0F1A';
const G = '#FFD700';
const PAPER = '#FDF5E6';

// 段落类型 → 中文标签映射
const SECTION_LABELS: Record<string, string> = {
  gua: '卦象',
  ben_gua: '本卦',
  bian_gua: '变卦',
  ti_yong: '体用生克',
  yao: '动爻',
  stars: '星曜',
  warning: '提醒',
  luck: '吉凶',
  summary: '总结',
};

interface Props { result: ToolResult }

/** 判断是否为卦符行（含 Unicode 卦符字符） */
function isGuaCharLine(line: string): boolean {
  const guaChars = ['䷀', '䷁', '䷂', '䷃', '䷄', '䷅', '䷆', '䷇', '䷈', '䷉', '䷊', '䷋',
    '䷌', '䷍', '䷎', '䷏', '䷐', '䷑', '䷒', '䷓', '䷔', '䷕', '䷖', '䷗',
    '䷘', '䷙', '䷚', '䷛', '䷜', '䷝', '䷞', '䷟', '䷠', '䷡', '䷢', '䷣',
    '䷤', '䷥', '䷦', '䷧', '䷨', '䷩', '䷪', '䷫', '䷬', '䷭', '䷮', '䷯',
    '䷰', '䷱', '䷲', '䷳', '䷴', '䷵', '䷶', '䷷', '䷸', '䷹', '䷺', '䷻',
    '䷼', '䷽', '䷾', '䷿'];
  return guaChars.some(c => line.includes(c));
}

/** 判断是否为键值对行（key：value 或 key: value 格式） */
function isPairLine(line: string): { key: string; value: string } | null {
  // 匹配中文冒号或英文冒号
  const m = line.match(/^(.+?)[：:](.+)$/);
  if (m) return { key: m[1].trim(), value: m[2].trim() };
  return null;
}

/** 判断是否为副标题行（## 开头） */
function isSubHeader(line: string): boolean {
  return /^#{2,3}\s/.test(line);
}

/** 渲染单行内容，自动检测类型 */
function renderLine(line: string, index: number, sectionType: string | undefined, isDark: boolean) {
  // 副标题
  if (isSubHeader(line)) {
    const text = line.replace(/^#+\s*/, '');
    return (
      <Text key={index} style={[styles.subHeader, isDark && styles.subHeaderDark]}>
        {text}
      </Text>
    );
  }

  // 卦符
  if (isGuaCharLine(line)) {
    return (
      <Text key={index} style={styles.guaChar}>
        {line}
      </Text>
    );
  }

  // 键值对
  const pair = isPairLine(line);
  if (pair) {
    return (
      <View key={index} style={styles.pairRow}>
        <Text style={[styles.pairKey, isDark && styles.pairKeyDark]}>{pair.key}</Text>
        <Text style={[styles.pairValue, isDark && styles.pairValueDark]}>{pair.value}</Text>
      </View>
    );
  }

  // 普通行
  return (
    <Text
      key={index}
      style={[
        styles.line,
        sectionType === 'warning' && styles.warningText,
        sectionType === 'gua' && styles.guaText,
        isDark && styles.lineDark,
      ]}
      selectable
    >
      {line}
    </Text>
  );
}

export function ToolResultCard({ result }: Props) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View style={[styles.card, isDark && styles.cardDark]}>
      {/* 标题区 */}
      <View style={styles.titleRow}>
        <View style={styles.titleDeco} />
        <Text style={[styles.title, isDark && styles.titleDark]}>
          {result.display.title}
        </Text>
        <View style={styles.titleDeco} />
      </View>

      {result.display.sections.map((section, i) => {
        const sectionLabel = SECTION_LABELS[section.type || ''] || section.heading;

        return (
          <View key={i} style={styles.section}>
            {/* 带标签的标题 */}
            <View style={styles.sectionHeaderRow}>
              {section.type && SECTION_LABELS[section.type] && (
                <View style={[
                  styles.sectionTag,
                  section.type === 'gua' && styles.tagGua,
                  section.type === 'warning' && styles.tagWarning,
                  section.type === 'luck' && styles.tagLuck,
                  section.type === 'stars' && styles.tagStars,
                ]}>
                  <Text style={styles.sectionTagText}>{sectionLabel}</Text>
                </View>
              )}
            </View>

            <View
              style={[
                styles.sectionContent,
                section.type === 'gua' && styles.guaStyle,
                section.type === 'stars' && styles.starsStyle,
                section.type === 'warning' && styles.warningStyle,
                // @ts-ignore
                section.type === 'luck' && styles.luckStyle,
                isDark && styles.sectionContentDark,
              ]}
            >
              {section.lines.map((line, j) => renderLine(line, j, section.type, isDark))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: PAPER, borderRadius: 12, padding: 14, marginVertical: 6,
    borderWidth: 1, borderColor: '#D4C5B5',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 2, elevation: 2,
  },
  cardDark: { backgroundColor: '#1A0A02', borderColor: '#4A3520' },

  /* 标题 */
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 12, gap: 8 },
  titleDeco: { flex: 1, height: 1, backgroundColor: '#D4C5B5', maxWidth: 40 },
  title: { fontSize: 16, fontWeight: 'bold', color: P, textAlign: 'center', letterSpacing: 1 },
  titleDark: { color: G },

  /* 段落 */
  section: { marginBottom: 10 },

  /* 标签行 */
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  sectionTag: {
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4,
  },
  tagGua: { backgroundColor: P },
  tagWarning: { backgroundColor: '#FF6B35' },
  tagLuck: { backgroundColor: G },
  tagStars: { backgroundColor: D },
  sectionTagText: { fontSize: 11, color: '#FFF', fontWeight: '700' },

  /* 内容容器 */
  sectionContent: { paddingHorizontal: 4 },
  sectionContentDark: {},
  guaStyle: { backgroundColor: P, borderRadius: 8, padding: 10, borderLeftWidth: 3, borderLeftColor: G },
  starsStyle: { backgroundColor: D, borderRadius: 8, padding: 10 },
  warningStyle: { backgroundColor: '#FFF3E0', borderRadius: 8, padding: 10, borderLeftWidth: 3, borderLeftColor: '#FF6B35' },
  luckStyle: { backgroundColor: 'rgba(255,215,0,0.1)', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: G },

  /* 副标题 */
  subHeader: { fontSize: 13, fontWeight: '700', color: P, marginTop: 6, marginBottom: 4, letterSpacing: 1 },
  subHeaderDark: { color: '#DAA520' },

  /* 卦符大字 */
  guaChar: { fontSize: 22, textAlign: 'center', color: '#FFF', marginVertical: 4, letterSpacing: 4 },

  /* 键值对 */
  pairRow: { flexDirection: 'row', marginVertical: 1 },
  pairKey: { fontSize: 13, color: '#666', fontWeight: '600', minWidth: 70 },
  pairKeyDark: { color: '#A08060' },
  pairValue: { fontSize: 13, color: '#333', flex: 1 },
  pairValueDark: { color: '#C8A882' },

  /* 普通行 */
  line: { fontSize: 14, color: '#333', lineHeight: 22 },
  lineDark: { color: '#C8A882' },
  guaText: { color: '#FFF' },
  warningText: { color: '#D32F2F' },
});
