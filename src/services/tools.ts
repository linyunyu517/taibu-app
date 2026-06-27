/**
 * taibu 15 个命理工具 Function Calling 定义
 * 供 DeepSeek API 调用
 */
import type { ToolDefinition } from '../types';

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  // ===== 1. 六爻 (LiuYao) — 对齐 MCP =====
  {
    name: 'liuyao',
    description: '六爻排卦 - 根据问题与起卦信息排出六爻盘面。使用三枚铜钱摇卦，基于纳甲筮法解卦。必填：question, yongShenTargets, date。起卦方式(method)：auto自动/select选卦/time时间/number数字。method=number时需提供numbers数组(2-3个数字)；method=select时需提供hexagramName本卦名。',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '占卜问题（必填，如"今年财运如何"）' },
        yongShenTargets: {
          type: 'array', description: '用神目标列表（必填），根据占问主题选择：父母、兄弟、子孙、妻财、官鬼。eg. ["妻财","官鬼"]',
          items: { type: 'string', enum: ['父母', '兄弟', '子孙', '妻财', '官鬼'] },
        },
        method: {
          type: 'string', description: '起卦方式',
          enum: ['auto', 'select', 'time', 'number'],
        },
        numbers: {
          type: 'array', description: '数字起卦序列（method=number时提供，2-3个数字）。eg. [3, 8, 6]',
          items: { type: 'number' },
        },
        hexagramName: { type: 'string', description: '选卦模式下的本卦卦名或卦码（method=select时必填）。eg. "乾为天"' },
        changedHexagramName: { type: 'string', description: '选卦模式下的变卦卦名或卦码' },
        date: { type: 'string', description: '占卜日期时间（必填）。格式 YYYY-MM-DDTHH:MM 或 YYYY-MM-DD HH:MM' },
      },
      required: ['question', 'yongShenTargets', 'date'],
    },
  },

  // ===== 2. 八字 (BaZi) — 对齐 MCP =====
  {
    name: 'bazi',
    description: '八字命盘 - 根据出生信息计算四柱命盘（子平法）。必填：gender, birthYear, birthMonth, birthDay, birthHour。输出：四柱干支、藏干、十神、五行旺衰、大运流年、喜用神。',
    inputSchema: {
      type: 'object',
      properties: {
        gender: { type: 'string', description: '性别（必填）', enum: ['male', 'female'] },
        birthYear: { type: 'integer', description: '出生年（必填，1900-2100）。eg. 1990', minimum: 1900, maximum: 2100 },
        birthMonth: { type: 'integer', description: '出生月（必填，1-12）', minimum: 1, maximum: 12 },
        birthDay: { type: 'integer', description: '出生日（必填，1-31）', minimum: 1, maximum: 31 },
        birthHour: { type: 'integer', description: '出生时（必填，0-23）', minimum: 0, maximum: 23 },
        birthMinute: { type: 'integer', description: '出生分（0-59）', minimum: 0, maximum: 59, default: 0 },
        calendarType: { type: 'string', description: '历法类型。solar=公历，lunar=农历', enum: ['solar', 'lunar'] },
        isLeapMonth: { type: 'boolean', description: '农历闰月标记', default: false },
        birthPlace: { type: 'string', description: '出生地点（用于真太阳时校准）。eg. "北京"' },
        longitude: { type: 'number', description: '出生地经度' },
      },
      required: ['gender', 'birthYear', 'birthMonth', 'birthDay', 'birthHour'],
    },
  },

  // ===== 3. 紫微斗数 (ZiWei) — 对齐 MCP =====
  {
    name: 'ziwei',
    description: '紫微斗数命盘 - 根据出生年月日时排盘。必填：gender, birthYear, birthMonth, birthDay, birthHour。输出：十二宫（命宫/兄弟/夫妻/子女/财帛/疾厄/迁移/交友/官禄/田宅/福德/父母）、主星辅星、四化、大限。',
    inputSchema: {
      type: 'object',
      properties: {
        gender: { type: 'string', description: '性别（必填）', enum: ['male', 'female'] },
        birthYear: { type: 'integer', description: '出生年（必填，1900-2100）', minimum: 1900, maximum: 2100 },
        birthMonth: { type: 'integer', description: '出生月（必填，1-12）', minimum: 1, maximum: 12 },
        birthDay: { type: 'integer', description: '出生日（必填，1-31）', minimum: 1, maximum: 31 },
        birthHour: { type: 'integer', description: '出生时（必填，0-23）', minimum: 0, maximum: 23 },
        birthMinute: { type: 'integer', description: '出生分（0-59）', minimum: 0, maximum: 59, default: 0 },
        calendarType: { type: 'string', description: '历法类型', enum: ['solar', 'lunar'] },
        isLeapMonth: { type: 'boolean', description: '农历闰月标记', default: false },
        longitude: { type: 'number', description: '出生地经度' },
      },
      required: ['gender', 'birthYear', 'birthMonth', 'birthDay', 'birthHour'],
    },
  },

  // ===== 4. 梅花易数 (MeiHua) — 对齐 MCP（覆盖7种起卦方法） =====
  {
    name: 'meihua',
    description: '梅花易数起卦 - 支持7种起卦方式。必填：question, date。method可选：time(时间起卦)/count_with_time(物数)+count+countCategory/text_split(字占)+text+textSplitMode/measure(丈尺)+measureKind+majorValue+minorValue/classifier_pair(类象)+upperCue+lowerCue/select(选卦)+movingLine+(hexagramName或upperTrigram+lowerTrigram)/number_pair(双数)+numbers(2个数)/number_triplet(三数)+numbers(3个数)',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '占卜问题（必填）' },
        date: { type: 'string', description: '起卦日期时间（必填）。格式 YYYY-MM-DDTHH:MM[:SS]' },
        method: {
          type: 'string', description: '起卦方式。不填默认time',
          enum: ['time', 'count_with_time', 'text_split', 'measure', 'classifier_pair', 'select', 'number_pair', 'number_triplet'],
        },
        count: { type: 'integer', description: '物数或声数（method=count_with_time时必填）' },
        countCategory: { type: 'string', description: '数量来源（method=count_with_time时必填）', enum: ['item', 'sound'] },
        text: { type: 'string', description: '字占文本（method=text_split时使用）' },
        textSplitMode: { type: 'string', description: '字占拆分方式', enum: ['auto', 'count', 'sentence_pair', 'stroke'] },
        multiSentenceStrategy: { type: 'string', description: '多句文本取句方式', enum: ['first', 'last'] },
        sentences: {
          type: 'array', description: '上下卦对应的两句文本。eg. ["欲穷千里目", "更上一层楼"]',
          items: { type: 'string' },
        },
        leftStrokeCount: { type: 'integer', description: '左边或上半边笔画数' },
        rightStrokeCount: { type: 'integer', description: '右边或下半边笔画数' },
        measureKind: { type: 'string', description: '量法（method=measure时必填）', enum: ['丈尺', '尺寸'] },
        majorValue: { type: 'number', description: '大单位数值（method=measure时必填）' },
        minorValue: { type: 'number', description: '小单位数值（method=measure时必填）' },
        upperCue: { type: 'string', description: '上卦类象提示词（method=classifier_pair时必填）' },
        upperCueCategory: {
          type: 'string', description: '上卦类象类别',
          enum: ['direction', 'color', 'weather', 'person', 'body', 'animal', 'object', 'shape', 'trigram'],
        },
        lowerCue: { type: 'string', description: '下卦类象提示词（method=classifier_pair时必填）' },
        lowerCueCategory: {
          type: 'string', description: '下卦类象类别',
          enum: ['direction', 'color', 'weather', 'person', 'body', 'animal', 'object', 'shape', 'trigram'],
        },
        hexagramName: { type: 'string', description: '指定本卦卦名或卦码。eg. "火地晋"' },
        upperTrigram: { type: 'string', description: '指定上卦（method=select时使用）' },
        lowerTrigram: { type: 'string', description: '指定下卦（method=select时使用）' },
        movingLine: { type: 'integer', description: '指定动爻1-6（method=select时必填）', minimum: 1, maximum: 6 },
        numbers: {
          type: 'array', description: '报数序列。number_pair需2个数，number_triplet需3个数。eg. [3, 8]',
          items: { type: 'number' },
        },
      },
      required: ['question', 'date'],
    },
  },

  // ===== 5. 奇门遁甲 (QiMen) — 对齐 MCP =====
  {
    name: 'qimen',
    description: '奇门遁甲时盘预测 - 基于年月日时排盘。输出：九宫、八门、九星、八神、天干地支、值符、值使、吉凶格。适合问方位、出行、策略。',
    inputSchema: {
      type: 'object',
      properties: {
        year: { type: 'integer', description: '年（必填，1900-2100）', minimum: 1900, maximum: 2100 },
        month: { type: 'integer', description: '月（必填，1-12）', minimum: 1, maximum: 12 },
        day: { type: 'integer', description: '日（必填，1-31）', minimum: 1, maximum: 31 },
        hour: { type: 'integer', description: '时（必填，0-23）', minimum: 0, maximum: 23 },
        minute: { type: 'integer', description: '分（0-59）', minimum: 0, maximum: 59, default: 0 },
        question: { type: 'string', description: '占问事项' },
        panType: { type: 'string', description: '盘式', enum: ['zhuan'] },
        juMethod: { type: 'string', description: '定局法。chaibu=拆补，maoshan=茅山', enum: ['chaibu', 'maoshan'] },
        zhiFuJiGong: { type: 'string', description: '直符寄宫方式', enum: ['ji_liuyi', 'ji_wugong'] },
      },
      required: ['year', 'month', 'day', 'hour'],
    },
  },

  // ===== 6. 正易 (ZhengYi) =====
  {
    name: 'zhengyi',
    description: '正易占卜（邵雍先天易学）。基于年月日策数推演卦象。输出：卦象、卦序、策数、位图。',
    inputSchema: {
      type: 'object',
      properties: {
        question: { type: 'string', description: '所求问之事（必填）' },
        year: { type: 'integer', description: '年数（必填）。eg. 2024' },
        month: { type: 'integer', description: '月数（必填，1-12）', minimum: 1, maximum: 12 },
        day: { type: 'integer', description: '日数（必填，1-31）', minimum: 1, maximum: 31 },
      },
      required: ['question', 'year', 'month', 'day'],
    },
  },

  // ===== 7. 太乙神数 (TaiYi) — 对齐 MCP =====
  {
    name: 'taiyi',
    description: '太乙神数推演 - 基于观测模式和日期推算太乙格局。必填：mode(观测尺度), date(观测日期)。mode=year/month时只需date；mode=hour时需hour数(0-23)；mode=minute时需hour+minute。输出：太乙、文昌、计神、主客算、十六宫大游。',
    inputSchema: {
      type: 'object',
      properties: {
        mode: {
          type: 'string', description: '观测尺度（必填）',
          enum: ['year', 'month', 'day', 'hour', 'minute'],
        },
        date: { type: 'string', description: '观测日期（必填）。格式 YYYY-MM-DD' },
        hour: { type: 'integer', description: '小时（0-23）。mode=hour/minute时必填', minimum: 0, maximum: 23 },
        minute: { type: 'integer', description: '分钟（0-59）。mode=minute时必填', minimum: 0, maximum: 59, default: 0 },
        question: { type: 'string', description: '占问事项' },
      },
      required: ['mode', 'date'],
    },
  },

  // ===== 8. 小六壬 (XiaoLiuRen) — 对齐 MCP =====
  {
    name: 'xiaoliuren',
    description: '小六壬占测 - 根据农历月日时辰推算掌诀。必填：lunarMonth(农历月), lunarDay(农历日), hour(时辰序号1-12或0-23)。快速简便，适合问日常小事。输出：掌诀（大安/留连/速喜/赤口/小吉/空亡）、五行、方位、断辞。',
    inputSchema: {
      type: 'object',
      properties: {
        lunarMonth: { type: 'integer', description: '农历月（必填，1-12）', minimum: 1, maximum: 12 },
        lunarDay: { type: 'integer', description: '农历日（必填，1-30）', minimum: 1, maximum: 30 },
        hour: { type: 'integer', description: '时辰序号（必填）。子=1,丑=2,...,亥=12；或0-23的小时数', minimum: 0, maximum: 23 },
        question: { type: 'string', description: '占问事项' },
        numbers: {
          type: 'array', description: '直接输入三个数字替代月日时。eg. [3, 6, 9]',
          items: { type: 'number' },
        },
      },
      required: ['lunarMonth', 'lunarDay', 'hour'],
    },
  },

  // ===== 9. 大六壬 (DaLiuRen) — 对齐 MCP =====
  {
    name: 'daliuren',
    description: '大六壬占卜 - 根据日期时辰排四课三传。必填：date(公历日期), hour(小时0-23)。输出：四课、三传、天将、遁干、毕法赋。适合问大事、长期趋势。',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: '公历日期（必填）。格式 YYYY-MM-DD' },
        hour: { type: 'integer', description: '小时（必填，0-23）', minimum: 0, maximum: 23 },
        minute: { type: 'integer', description: '分钟（0-59）', minimum: 0, maximum: 59, default: 0 },
        question: { type: 'string', description: '占事' },
        birthYear: { type: 'integer', description: '出生年，用于本命/行年' },
        gender: { type: 'string', description: '性别，用于行年', enum: ['male', 'female'] },
      },
      required: ['date', 'hour'],
    },
  },

  // ===== 10. 解卦 (JieGua) =====
  {
    name: 'jiegua',
    description: '通用解卦。针对已有卦象进行解读。输出：卦辞、爻辞、彖传、象传解读。',
    inputSchema: {
      type: 'object',
      properties: {
        gua_name: { type: 'string', description: '卦名（必填）。eg. "乾为天"、"火地晋"' },
        yaos: { type: 'string', description: '动爻位置和变化。eg. "初九变初六"' },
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
        question: { type: 'string', description: '所求问之事（必填）' },
        category: {
          type: 'string',
          description: '签筒类别',
          enum: ['general', 'love', 'career', 'health', 'wealth'],
        },
        seed: { type: 'integer', description: '随机种子（用于复现同一结果）' },
      },
      required: ['question'],
    },
  },

  // ===== 12. 数字卦 (FuKua) =====
  {
    name: 'fukua',
    description: '数字卦。基于任意数字生成卦象，用梅花易数规则解读。输出：本卦、变卦、体用、吉凶。',
    inputSchema: {
      type: 'object',
      properties: {
        numbers: { type: 'array', description: '数字序列（必填）。eg. [3, 6, 9, 2]', items: { type: 'number' } },
        question: { type: 'string', description: '所求问之事（必填）' },
      },
      required: ['numbers', 'question'],
    },
  },

  // ===== 13. 看相 (Xiang / Physiognomy) =====
  {
    name: 'xiangshu',
    description: '面相/手相分析。基于描述的视觉特征进行分析。输出：五行面相、气色、运势分析。',
    inputSchema: {
      type: 'object',
      properties: {
        features: { type: 'string', description: '面部或手部特征描述（必填）。eg. "额头宽阔，鼻梁挺直，面色红润"' },
        type: { type: 'string', description: '类型（必填）', enum: ['face', 'hand'] },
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
        year: { type: 'integer', description: '年份' },
        month: { type: 'integer', description: '月份' },
        day: { type: 'integer', description: '日期' },
        matters: { type: 'string', description: '所谋之事（必填）。eg. "嫁娶"、"搬家"、"开业"' },
        query: { type: 'string', description: '查询类型', enum: ['daily', 'monthly', 'yearly'] },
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
        birthYear: { type: 'integer', description: '出生年（必填）', minimum: 1900, maximum: 2100 },
        birthMonth: { type: 'integer', description: '出生月（必填，1-12）', minimum: 1, maximum: 12 },
        birthDay: { type: 'integer', description: '出生日（必填，1-31）', minimum: 1, maximum: 31 },
        gender: { type: 'string', description: '性别（必填）', enum: ['male', 'female'] },
      },
      required: ['birthYear', 'birthMonth', 'birthDay', 'gender'],
    },
  },
];

export const TOOL_MAP = new Map<string, ToolDefinition>(
  TOOL_DEFINITIONS.map((t) => [t.name, t])
);
