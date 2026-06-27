/**
 * taibu 15 个命理工具 Function Calling 定义
 * 供 DeepSeek API 调用
 */
import type { ToolDefinition } from '../types';

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  // ===== 1. 六爻 (LiuYao) =====
  {
    name: 'liuyao',
    description: '六爻占卜。使用三枚铜钱摇卦，基于纳甲筮法解卦。适合问具体事情（感情、事业、财运、出行等）。输出：本卦、变卦、世应、六亲、六神、动爻、月建日辰、吉凶断语。',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '所求问之事（eg."今年财运如何"）' },
        year: { type: 'string', description: '农历年（干支）' },
        month: { type: 'string', description: '农历月（数字）' },
        day: { type: 'string', description: '农历日（数字）' },
        hour: { type: 'string', description: '时辰（子丑寅卯...）' },
        coins: {
          type: 'string',
          description: '六次摇卦结果，3背=老阳(0)，2背=少阳(—)，1背=少阴(--)，0背=老阴(x)。eg."0,1,1,2,3,0"',
        },
        yao: { type: 'string', description: '动爻位置（1-6）' },
      },
      required: ['question'],
    },
  },

  // ===== 2. 八字 (BaZi) =====
  {
    name: 'bazi',
    description: '八字命理（四柱预测）。基于出生年月日时排盘，用子平法分析命局。输出：四柱干支、藏干、十神、大运流年、五行旺衰、喜用神。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '出生年（公历，如1990）' },
        month: { type: 'string', description: '出生月（公历，1-12）' },
        day: { type: 'string', description: '出生日（公历，1-31）' },
        hour: { type: 'string', description: '出生时辰（子丑寅卯辰巳午未申酉戌亥）' },
        gender: { type: 'string', description: '性别（male/female）' },
        calendar: { type: 'string', description: '历法（solar/lunar），默认solar' },
      },
      required: ['year', 'month', 'day', 'hour', 'gender'],
    },
  },

  // ===== 3. 紫微斗数 (ZiWei) =====
  {
    name: 'ziwei',
    description: '紫微斗数命盘。基于出生年月日时排盘。输出：十二宫（命宫、兄弟、夫妻、子女、财帛、疾厄、迁移、交友、官禄、田宅、福德、父母）、主星、辅星、四化、大限。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '出生年（公历）' },
        month: { type: 'string', description: '出生月（公历）' },
        day: { type: 'string', description: '出生日（公历）' },
        hour: { type: 'string', description: '出生时辰（子丑寅卯...）' },
        gender: { type: 'string', description: '性别（male/female）' },
      },
      required: ['year', 'month', 'day', 'hour', 'gender'],
    },
  },

  // ===== 4. 梅花易数 (MeiHua) =====
  {
    name: 'meihua',
    description: '梅花易数占卜。基于数字或物象起卦，以体用生克断吉凶。适合问具体事情，快速起卦。输出：本卦、互卦、变卦、体用、生克、吉凶。',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '所求问之事' },
        number1: { type: 'string', description: '第一个数字（上卦）' },
        number2: { type: 'string', description: '第二个数字（下卦）' },
        number3: { type: 'string', description: '第三个数字（动爻）' },
        text: { type: 'string', description: '文字起卦（用文字总笔画或拼音字母数起卦）' },
        date: { type: 'string', description: '日期（用于取数，格式YYYY-MM-DD）' },
      },
      required: ['question'],
    },
  },

  // ===== 5. 奇门遁甲 (QiMen) =====
  {
    name: 'qimen',
    description: '奇门遁甲时盘预测。基于当前或指定时间排盘。输出：九宫、八门、九星、八神、天干地支、值符、值使、吉凶格。适合问方位、出行、策略。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '年份（公历）' },
        month: { type: 'string', description: '月份（公历）' },
        day: { type: 'string', description: '日期（公历）' },
        hour: { type: 'string', description: '时辰' },
        board: { type: 'string', description: '遁甲局（阳遁/阴遁+局数，如"阳遁三局"）' },
      },
      required: ['year', 'month', 'day', 'hour'],
    },
  },

  // ===== 6. 正易 (ZhengYi) =====
  {
    name: 'zhengyi',
    description: '正易占卜（邵雍先天易学）。输出：卦象、卦序、策数、位图。',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '所求问之事' },
        year: { type: 'string', description: '年数' },
        month: { type: 'string', description: '月数' },
        day: { type: 'string', description: '日数' },
      },
      required: ['question', 'year', 'month', 'day'],
    },
  },

  // ===== 7. 太乙神数 (TaiYi) =====
  {
    name: 'taiyi',
    description: '太乙神数推演。基于年月日时推太乙格局。输出：太乙、文昌、计神、主客算、十六宫大游。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '年份' },
        month: { type: 'string', description: '月份' },
        day: { type: 'string', description: '日期' },
        hour: { type: 'string', description: '时辰' },
      },
      required: ['year', 'month', 'day', 'hour'],
    },
  },

  // ===== 8. 小六壬 (XiaoLiuRen) =====
  {
    name: 'xiaoliuren',
    description: '小六壬占卜。基于月日时三个数字推算掌诀。快速简便，适合问日常小事。输出：掌诀（大安/留连/速喜/赤口/小吉/空亡）、五行、方位、断辞。',
    inputSchema: {
      type: 'object',
      properties: {
        month: { type: 'string', description: '农历月（数字）' },
        day: { type: 'string', description: '农历日（数字）' },
        hour: { type: 'string', description: '时辰（子丑寅卯...）' },
        numbers: { type: 'string', description: '直接输入三个数字，逗号分隔。eg."3,6,9"。若此字段有值则优先使用' },
        question: { type: 'string', description: '所求问之事' },
      },
      required: [],
    },
  },

  // ===== 9. 大六壬 (DaLiuRen) =====
  {
    name: 'daliuren',
    description: '大六壬占卜。基于月将和时辰排盘。输出：四课、三传、天将、遁干、毕法赋。适合问大事、长期趋势。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '年份' },
        month: { type: 'string', description: '月份（农历）' },
        day: { type: 'string', description: '日期（干支）' },
        hour: { type: 'string', description: '时辰' },
        yuejiang: { type: 'string', description: '月将（如"申"）' },
      },
      required: ['year', 'month', 'day', 'hour'],
    },
  },

  // ===== 10. 解卦 (JieGua) =====
  {
    name: 'jiegua',
    description: '通用解卦。针对已有卦象（无论何种方式起卦）进行解读。输出：卦辞、爻辞、彖传、象传解读。',
    inputSchema: {
      type: 'object',
      properties: {
        gua_name: { type: 'string', description: '卦名（如"乾为天"）' },
        yaos: { type: 'string', description: '动爻位置和变化。eg."初九变初六"' },
        question: { type: 'string', description: '所求问之事' },
      },
      required: ['gua_name', 'question'],
    },
  },

  // ===== 11. 抽签 (ChouQian) =====
  {
    name: 'chouqian',
    description: '灵签占卜。模拟抽签。输出：签号、签诗、吉凶、解签。',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '所求问之事' },
        category: {
          type: 'string',
          description: '签筒类别',
          enum: ['general', 'love', 'career', 'health', 'wealth'],
        },
        seed: { type: 'string', description: '随机种子（用于复现）' },
      },
      required: ['question'],
    },
  },

  // ===== 12. 数字卦 (FuKua / Number Gua) =====
  {
    name: 'fukua',
    description: '数字卦。基于任意数字生成卦象，用梅花易数规则解读。适合无法起卦时用数字代替。输出：本卦、变卦、体用、吉凶。',
    inputSchema: {
      type: 'object',
      properties: {
        numbers: { type: 'string', description: '一组数字，逗号分隔。eg."3,6,9,2"' },
        question: { type: 'string', description: '所求问之事' },
      },
      required: ['numbers', 'question'],
    },
  },

  // ===== 13. 看相 (Xiang / Physiognomy) =====
  {
    name: 'xiangshu',
    description: '面相/手相分析。基于描述的面部或手部特征进行分析。输出：五行面相、气色、运势分析。',
    inputSchema: {
      type: 'object',
      properties: {
        features: { type: 'string', description: '面部或手部特征描述' },
        type: { type: 'string', description: '类型（face/hand）', enum: ['face', 'hand'] },
        question: { type: 'string', description: '所求问之事' },
      },
      required: ['features', 'type'],
    },
  },

  // ===== 14. 避忌 (BiGui / Taboo) =====
  {
    name: 'bigui',
    description: '择日避忌查询。基于时间和事项选择吉日或查看避忌。输出：宜忌、吉神、凶神、冲煞。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '年份' },
        month: { type: 'string', description: '月份' },
        day: { type: 'string', description: '日期' },
        matters: { type: 'string', description: '所谋之事（嫁娶/搬家/开业/出行等）' },
        query: { type: 'string', description: '查询类型（daily/monthly/yearly）' },
      },
      required: ['matters'],
    },
  },

  // ===== 15. 前世占卜 (QianShi / Past Life) =====
  {
    name: 'qianshi',
    description: '前世占卜。基于出生信息推测前世因缘。输出：前世身份、因果业力、今生课题。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'string', description: '出生年' },
        month: { type: 'string', description: '出生月' },
        day: { type: 'string', description: '出生日' },
        gender: { type: 'string', description: '性别' },
      },
      required: ['year', 'month', 'day', 'gender'],
    },
  },
];

export const TOOL_MAP = new Map<string, ToolDefinition>(
  TOOL_DEFINITIONS.map((t) => [t.name, t])
);
