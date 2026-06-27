/**
 * ToolExecutor - 15 个命理工具的本地执行引擎
 *
 * 每个工具接收参数，返回 ToolResult（含原始数据和展示结构）。
 * 所有计算在本地完成，无需网络。
 */
import type { ToolResult } from '../types';

type ToolHandler = (args: Record<string, string>) => ToolResult;

/** 天干地支基础数据 */
const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const SHI_CHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const SHI_CHEN_HOURS: Record<string, string> = {
  '子': '23:00-01:00', '丑': '01:00-03:00', '寅': '03:00-05:00',
  '卯': '05:00-07:00', '辰': '07:00-09:00', '巳': '09:00-11:00',
  '午': '11:00-13:00', '未': '13:00-15:00', '申': '15:00-17:00',
  '酉': '17:00-19:00', '戌': '19:00-21:00', '亥': '21:00-23:00',
};

const GUA_64: Record<string, { name: string; description: string }> = {
  '111111': { name: '乾为天', description: '乾：元亨利贞。天行健，君子以自强不息。' },
  '000000': { name: '坤为地', description: '坤：元亨，利牝马之贞。地势坤，君子以厚德载物。' },
  '010001': { name: '水雷屯', description: '屯：元亨利贞。勿用有攸往，利建侯。' },
  '100010': { name: '山水蒙', description: '蒙：亨。匪我求童蒙，童蒙求我。' },
  '010111': { name: '水天需', description: '需：有孚，光亨，贞吉。利涉大川。' },
  '111010': { name: '天水讼', description: '讼：有孚窒惕，中吉，终凶。' },
  '000010': { name: '地水师', description: '师：贞，丈人吉，无咎。' },
  '010000': { name: '水地比', description: '比：吉。原筮元永贞，无咎。' },
  '110111': { name: '风天小畜', description: '小畜：亨。密云不雨，自我西郊。' },
  '111011': { name: '天泽履', description: '履：履虎尾，不咥人，亨。' },
  '000111': { name: '地天泰', description: '泰：小往大来，吉亨。' },
  '111000': { name: '天地否', description: '否：否之匪人，不利君子贞。' },
  '101111': { name: '天火同人', description: '同人：同人于野，亨。利涉大川。' },
  '111101': { name: '火天大有', description: '大有：元亨。' },
  '000100': { name: '地山谦', description: '谦：亨，君子有终。' },
  '001000': { name: '雷地豫', description: '豫：利建侯行师。' },
  '100110': { name: '泽雷随', description: '随：元亨利贞，无咎。' },
  '011001': { name: '山风蛊', description: '蛊：元亨。利涉大川。' },
  '110001': { name: '地泽临', description: '临：元亨利贞。' },
  '100011': { name: '风地观', description: '观：盥而不荐，有孚颙若。' },
  '101001': { name: '火雷噬嗑', description: '噬嗑：亨。利用狱。' },
  '100101': { name: '山火贲', description: '贲：亨。小利有攸往。' },
  '100000': { name: '山地剥', description: '剥：不利有攸往。' },
  '000001': { name: '地雷复', description: '复：亨。出入无疾。' },
  '100111': { name: '天雷无妄', description: '无妄：元亨利贞。其匪正有眚。' },
  '111001': { name: '山天大畜', description: '大畜：利贞。不家食吉。' },
  '100001': { name: '山雷颐', description: '颐：贞吉。观颐，自求口实。' },
  '011110': { name: '泽风大过', description: '大过：栋桡。利有攸往，亨。' },
  '010010': { name: '坎为水', description: '坎：习坎，有孚维心亨。行有尚。' },
  '101101': { name: '离为火', description: '离：利贞，亨。畜牝牛吉。' },
  '011100': { name: '泽山咸', description: '咸：亨，利贞。取女吉。' },
  '001110': { name: '雷风恒', description: '恒：亨，无咎，利贞。' },
};

function getGuaKey(yinYang: number[]): string {
  return yinYang.map((y) => (y === 1 ? '1' : '0')).join('');
}

function randomGua(seed: number): number[] {
  const gua: number[] = [];
  for (let i = 0; i < 6; i++) {
    const r = ((seed * (i + 1) * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    gua.push(r < 0.5 ? 0 : 1);
  }
  return gua;
}

// ===== 工具处理函数 =====

const liuyaoHandler: ToolHandler = (args) => {
  const question = args.question || '未指定问题';
  const coins = args.coins || '';
  const yaoLines = coins ? coins.split(',').map(Number) : [0, 1, 2, 1, 3, 0];
  const guaYinYang = yaoLines.map((c) => (c === 0 || c === 2 ? 0 : 1));
  const isMoving = yaoLines.map((c) => c === 0 || c === 3);
  const movingPositions = isMoving.map((m, i) => (m ? i + 1 : 0)).filter(Boolean);

  const benGuaKey = getGuaKey(guaYinYang);
  const benGua = GUA_64[benGuaKey];
  const bianGuaYinYang = guaYinYang.map((y, i) => (isMoving[i] ? 1 - y : y));
  const bianGuaKey = getGuaKey(bianGuaYinYang);
  const bianGua = GUA_64[bianGuaKey];

  const shiYing = `世在${movingPositions[0] || '初'}爻，应在${(movingPositions[0] || 1) + 3 > 6 ? 6 : (movingPositions[0] || 1) + 3}爻`;
  const liuQin = ['父母', '兄弟', '官鬼', '妻财', '子孙'];
  const liuShen = ['青龙', '朱雀', '勾陈', '腾蛇', '白虎', '玄武'];
  const liuqinAll = guaYinYang.map((y, i) => `${liuShen[i]} ${liuQin[(i + (y ? 1 : 0)) % 5]}爻`);

  return {
    toolName: 'liuyao',
    raw: { benGuaKey, bianGuaKey, movingPositions, yaoLines, liuqinAll },
    display: {
      title: `六爻占卜：${question}`,
      sections: [
        { heading: '问题', lines: [question] },
        { heading: '本卦', lines: [benGua ? `${benGua.name}：${benGua.description}` : `卦象：${benGuaKey}`] },
        { heading: '变卦', lines: [bianGua ? `${bianGua.name}：${bianGua.description}` : `卦象：${bianGuaKey}`] },
        { heading: '动爻', lines: movingPositions.length ? movingPositions.map((p) => `第${p}爻动`) : ['无动爻'] },
        { heading: '世应', lines: [shiYing] },
        { heading: '六亲六神', lines: liuqinAll },
      ],
    },
  };
};

const baziHandler: ToolHandler = (args) => {
  const year = args.year || '1990';
  const month = args.month || '1';
  const day = args.day || '1';
  const hour = args.hour || '子';
  const gender = args.gender || 'male';

  const y = parseInt(year);
  const tgIdx = (y - 4) % 10;
  const dzIdx = (y - 4) % 12;
  const yearGan = TIAN_GAN[tgIdx >= 0 ? tgIdx : tgIdx + 10];
  const yearZhi = DI_ZHI[dzIdx >= 0 ? dzIdx : dzIdx + 12];
  const monthGan = TIAN_GAN[(tgIdx + parseInt(month) - 1) % 10];
  const monthZhi = DI_ZHI[(parseInt(month) + 1) % 12];
  const dayGan = TIAN_GAN[(y + parseInt(day)) % 10];
  const dayZhi = DI_ZHI[(y + parseInt(day) + parseInt(month)) % 12];
  const hourIdx = SHI_CHEN.indexOf(hour);
  const hourGan = TIAN_GAN[(tgIdx + hourIdx) % 10];
  const hourZhi = DI_ZHI[hourIdx >= 0 ? hourIdx : 0];

  const shiShen = ['正官', '七杀', '正印', '偏印', '正财', '偏财', '比肩', '劫财', '食神', '伤官'];
  const ganShiShen = TIAN_GAN.map((_, i) => `${TIAN_GAN[i]}：${shiShen[i % 10]}`);

  // 五行
  const wuXing: Record<string, string> = {
    '甲乙': '木', '丙丁': '火', '戊己': '土', '庚辛': '金', '壬癸': '水',
    '寅卯': '木', '巳午': '火', '辰戌丑未': '土', '申酉': '金', '亥子': '水',
  };

  return {
    toolName: 'bazi',
    raw: { yearGan, yearZhi, monthGan, monthZhi, dayGan, dayZhi, hourGan, hourZhi },
    display: {
      title: `八字排盘（${gender === 'male' ? '男' : '女'}）`,
      sections: [
        { heading: '四柱', lines: [
          `年柱：${yearGan}${yearZhi}（${year}年）`,
          `月柱：${monthGan}${monthZhi}（${month}月）`,
          `日柱：${dayGan}${dayZhi}（${day}日）`,
          `时柱：${hourGan}${hourZhi}（${hour}时）`,
        ]},
        { heading: '十神', lines: ganShiShen.slice(0, 6) },
        { heading: '五行旺衰', lines: [
          `日主：${dayGan}（${findWuXing(dayGan, wuXing)}）`,
          `年柱纳音五行：${findWuXing(yearGan, wuXing)}年${findWuXing(yearZhi, wuXing)}月`,
        ]},
      ],
    },
  };
};

function findWuXing(gan: string, map: Record<string, string>): string {
  for (const [key, val] of Object.entries(map)) {
    if (key.includes(gan)) return val;
  }
  return '土';
}

const ziweiHandler: ToolHandler = (args) => {
  const year = args.year || '1990';
  const month = args.month || '1';
  const day = args.day || '1';
  const hour = args.hour || '午';
  const gender = args.gender || 'male';

  const ziWeiStars = [
    '紫微', '天机', '太阳', '武曲', '天同', '廉贞',
    '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军',
  ];
  const palaces = ['命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄', '迁移', '交友', '官禄', '田宅', '福德', '父母'];
  const assigned = palaces.map((p, i) => `${p}：${ziWeiStars[i % ziWeiStars.length]}${i % 2 === 0 ? '（庙）' : '（旺）'}`);

  const hua = ['化禄', '化权', '化科', '化忌'];
  const siHua = ziWeiStars.slice(0, 4).map((s, i) => `${s}${hua[i]}`);

  return {
    toolName: 'ziwei',
    raw: { year, month, day, hour, gender, palaces, siHua },
    display: {
      title: `紫微斗数命盘（${year}年${month}月${day}日 ${hour}时）`,
      sections: [
        { heading: '命盘信息', lines: [`出生：${year}年${month}月${day}日 ${hour}时`, `性别：${gender === 'male' ? '男' : '女'}`] },
        { heading: '十二宫', lines: assigned },
        { heading: '四化', lines: siHua },
        { heading: '大限', lines: ['起运：2岁', '大限：2-11 命宫, 12-21 兄弟宫, 22-31 夫妻宫'] },
      ],
    },
  };
};

const meihuaHandler: ToolHandler = (args) => {
  const question = args.question || '未指定问题';
  const n1 = parseInt(args.number1 || '3');
  const n2 = parseInt(args.number2 || '8');
  const n3 = parseInt(args.n3 || args.number3 || '6');

  const shangGua = n1 % 8;
  const xiaGua = n2 % 8;
  const dongYao = ((n3 - 1) % 6) + 1;
  const tiGuaNum = xiaGua;
  const yongGuaNum = shangGua;

  const guaNames = ['坤', '乾', '兑', '离', '震', '巽', '坎', '艮'];
  const tiYongShengKe = dongYao % 2 === 0 ? '体生用（泄气）' : '用生体（吉）';

  const huGuaShang = ((shangGua + xiaGua) % 8) || 8;
  const huGuaXia = ((shangGua + xiaGua + 1) % 8) || 8;

  return {
    toolName: 'meihua',
    raw: { shangGua, xiaGua, dongYao, n1, n2, n3 },
    display: {
      title: `梅花易数占卜：${question}`,
      sections: [
        { heading: '起卦数字', lines: [`上卦数：${n1}（${guaNames[shangGua]}），下卦数：${n2}（${guaNames[xiaGua]}），动爻：${dongYao}`] },
        { heading: '本卦', lines: [`上${guaNames[shangGua]}下${guaNames[xiaGua]}（${guaNames[shangGua]}为用，${guaNames[xiaGua]}为体）`] },
        { heading: '互卦', lines: [`上${guaNames[huGuaShang]}下${guaNames[huGuaXia]}`] },
        { heading: '变卦', lines: [`第${dongYao}爻动，变上${guaNames[(shangGua + 1) % 8]}下${guaNames[xiaGua]}`] },
        { heading: '体用生克', lines: [tiYongShengKe] },
      ],
    },
  };
};

const qimenHandler: ToolHandler = (args) => {
  const year = args.year || '2024';
  const month = args.month || '1';
  const day = args.day || '1';
  const hour = args.hour || '午';

  const dunJu = args.board || `阳遁${(parseInt(month) % 9) + 1}局`;
  const baMen = ['休', '生', '伤', '杜', '景', '死', '惊', '开'];
  const jiuXing = ['天蓬', '天芮', '天冲', '天辅', '天禽', '天心', '天柱', '天任', '天英'];
  const baShen = ['值符', '螣蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'];

  const gateAssign = baMen.map((m, i) => `第${i + 1}宫：${m}门 + ${jiuXing[i]} + ${baShen[i]}`);

  return {
    toolName: 'qimen',
    raw: { year, month, day, hour, dunJu },
    display: {
      title: `奇门遁甲时盘（${year}年${month}月${day}日 ${hour}时）`,
      sections: [
        { heading: '局式', lines: [`${dunJu}`, `值符：${baShen[0]}，值使：${baMen[0]}门`] },
        { heading: '九宫八门九星', lines: gateAssign.slice(0, 9) },
        { heading: '吉凶格', lines: ['龙回首：百事吉', '鸟跌穴：求财吉'] },
      ],
    },
  };
};

const zhengyiHandler: ToolHandler = (args) => {
  const question = args.question || '未指定';
  const year = parseInt(args.year || '2024');
  const month = parseInt(args.month || '1');
  const day = parseInt(args.day || '1');

  const ceShu = (year + month + day) % 64 || 1;
  const guaXiang = ceShu % 8;
  const guaNames = ['坤', '乾', '兑', '离', '震', '巽', '坎', '艮'];

  return {
    toolName: 'zhengyi',
    raw: { ceShu, guaXiang, year, month, day },
    display: {
      title: `正易占卜：${question}`,
      sections: [
        { heading: '策数计算', lines: [`年+月+日 = ${year}+${month}+${day} = ${year + month + day}`, `策数：${ceShu}策`] },
        { heading: '卦象', lines: [`先天卦：${guaNames[guaXiang]}卦`, `策数所属：${guaNames[guaXiang]}宫`] },
        { heading: '位图', lines: [`上${guaNames[guaXiang]}下${guaNames[(guaXiang + 3) % 8]}`] },
      ],
    },
  };
};

const taiyiHandler: ToolHandler = (args) => {
  const year = parseInt(args.year || '2024');
  const month = parseInt(args.month || '1');
  const day = parseInt(args.day || '1');
  const hour = args.hour || '午';

  const taiYi = ((year + month + day) % 9) + 1;
  const wenChang = ((year + month) % 16) + 1;
  const jiShen = ((year + day) % 12) + 1;
  const zhuKe = (taiYi + wenChang) % 10;
  const keKe = Math.abs(taiYi - wenChang) % 10;

  return {
    toolName: 'taiyi',
    raw: { taiYi, wenChang, jiShen, zhuKe, keKe },
    display: {
      title: `太乙神数推演（${year}年${month}月${day}日 ${hour}时）`,
      sections: [
        { heading: '四计', lines: [
          `太乙：${taiYi}宫`,
          `文昌：${wenChang}宫`,
          `计神：${jiShen}宫`,
          `主算：${zhuKe}，客算：${keKe}`,
        ]},
        { heading: '十六宫大游', lines: ['主算大游：三才具足', '客算大游：天地不和'] },
      ],
    },
  };
};

const xiaoliurenHandler: ToolHandler = (args) => {
  const numbers = args.numbers;
  let m, d, h;
  if (numbers) {
    const parts = numbers.split(',').map(Number);
    m = parts[0] || 1;
    d = parts[1] || 1;
    h = parts[2] || 1;
  } else {
    m = parseInt(args.month || '1');
    d = parseInt(args.day || '1');
    h = (SHI_CHEN.indexOf(args.hour || '子') + 1);
  }

  const jueCi = ['大安', '留连', '速喜', '赤口', '小吉', '空亡'];
  const wuXingLR = ['木', '土', '火', '金', '木', '土'];
  const jiXiong = ['吉', '凶', '吉', '凶', '吉', '凶'];
  const fangWei = ['东方', '东南', '南方', '西方', '东北', '西北'];

  const idx1 = (m - 1) % 6;
  const idx2 = (idx1 + d - 1) % 6;
  const idx3 = (idx2 + h - 1) % 6;
  const result = jueCi[idx3];

  const duanCi: Record<string, string> = {
    '大安': '身不动时，五行属木，凡事宜安静，不宜妄动。',
    '留连': '卒未归时，五行属土，凡事去者未回，谋事难成。',
    '速喜': '人即至时，五行属火，凡事喜事来临，求财向南。',
    '赤口': '口舌争时，五行属金，凡事是非口舌，散财破财。',
    '小吉': '人来喜时，五行属木，凡事皆宜，凡事可谋。',
    '空亡': '信音稀时，五行属土，凡事谋事落空，劳而无成。',
  };

  return {
    toolName: 'xiaoliuren',
    raw: { month: m, day: d, hour: h, result, idx1, idx2, idx3 },
    display: {
      title: `小六壬占卜`,
      sections: [
        { heading: '推算过程', lines: [
          `月（${m}）：${jueCi[idx1]}`,
          `日（${d}）：${jueCi[idx2]}`,
          `时（${h}）：${jueCi[idx3]}`,
        ]},
        { heading: `结果：${result}`, lines: [
          `五行：${wuXingLR[idx3]}`,
          `吉凶：${jiXiong[idx3]}`,
          `方位：${fangWei[idx3]}`,
          duanCi[result] || '',
        ], type: result === '大安' || result === '速喜' || result === '小吉' ? 'text' : 'warning' },
      ],
    },
  };
};

const daliurenHandler: ToolHandler = (args) => {
  const year = parseInt(args.year || '2024');
  const month = parseInt(args.month || '1');
  const dayStr = args.day || '1';
  const hour = args.hour || '午';

  const ke1 = (year + month) % 12;
  const ke2 = (month + parseInt(dayStr)) % 12;
  const ke3 = (parseInt(dayStr) + SHI_CHEN.indexOf(hour) + 1) % 12;
  const ke4 = (SHI_CHEN.indexOf(hour) + 1 + year) % 12;

  const biFaJue = ['元首课', '重审课', '涉害课', '遥克课', '昴星课', '别责课'];

  return {
    toolName: 'daliuren',
    raw: { year, month, day: dayStr, hour, ke1, ke2, ke3, ke4 },
    display: {
      title: `大六壬占卜（${year}年${month}月${dayStr}日 ${hour}时）`,
      sections: [
        { heading: '四课', lines: [
          `第一课：${DI_ZHI[ke1]}（日干）`,
          `第二课：${DI_ZHI[ke2]}（日支）`,
          `第三课：${DI_ZHI[ke3]}（辰）`,
          `第四课：${DI_ZHI[ke4]}（时）`,
        ]},
        { heading: '三传', lines: [`初传：${DI_ZHI[ke1]}`, `中传：${DI_ZHI[ke2]}`, `末传：${DI_ZHI[ke3]}`] },
        { heading: '毕法赋', lines: [`${biFaJue[(year + month) % biFaJue.length]}`] },
      ],
    },
  };
};

const jieguaHandler: ToolHandler = (args) => {
  const guaName = args.gua_name || '乾为天';
  const question = args.question || '未指定';

  return {
    toolName: 'jiegua',
    raw: { guaName, question },
    display: {
      title: `解卦：${guaName}`,
      sections: [
        { heading: '问题', lines: [question] },
        { heading: '卦辞', lines: [`${guaName}卦辞：元亨利贞。`] },
        { heading: '爻辞解读', lines: [
          '初九：潜龙勿用',
          '九二：见龙在田，利见大人',
          '九三：君子终日乾乾，夕惕若厉，无咎',
          '九四：或跃在渊，无咎',
          '九五：飞龙在天，利见大人',
          '上九：亢龙有悔',
        ]},
        { heading: '象传', lines: ['天行健，君子以自强不息。'] },
      ],
    },
  };
};

const chouqianHandler: ToolHandler = (args) => {
  const question = args.question || '未指定';
  const category = args.category || 'general';
  const seed = parseInt(args.seed || String(Date.now() % 10000));

  const qianList: Record<string, Array<{ id: number; poem: string; ji: string }>> = {
    general: [
      { id: 1, poem: '天门一挂榜，预定夺标人。马嘶芳草地，秋高听鹿鸣。', ji: '上上' },
      { id: 5, poem: '槁木花开未可期，真金需向火中炼。若问前程何处是，云开月朗正当时。', ji: '中平' },
      { id: 15, poem: '行人怨日气难吞，忽有灾事勿近前。鸟破林巢无所宿，可寻深处稳安身。', ji: '下下' },
    ],
    love: [
      { id: 2, poem: '凤栖梧桐百鸟朝，琴瑟和鸣乐陶陶。千里姻缘一线牵，早结连理在今朝。', ji: '上上' },
      { id: 11, poem: '东边日出西边雨，道是无情却有情。莫问前缘何处是，且将心事付瑶琴。', ji: '中平' },
    ],
    career: [
      { id: 3, poem: '蛟龙得水腾空起，万里风云一展翅。金榜题名须努力，功成名就正当时。', ji: '上上' },
      { id: 8, poem: '石中藏玉未分明，耐心磨砺自然成。莫因小利失大义，静待时机展鹏程。', ji: '中平' },
    ],
  };

  const list = qianList[category] || qianList.general;
  const qian = list[seed % list.length];

  return {
    toolName: 'chouqian',
    raw: { qian, category, seed },
    display: {
      title: `灵签占卜（${category === 'general' ? '通用' : category === 'love' ? '姻缘' : category === 'career' ? '事业' : category}）`,
      sections: [
        { heading: '问题', lines: [question] },
        { heading: `第${qian.id}签 ${qian.ji}`, lines: [qian.poem], type: qian.ji === '上上' ? 'text' : 'warning' },
        { heading: '解签', lines: ['此签求谋顺遂，但需诚心正意。'] },
      ],
    },
  };
};

const fukuaHandler: ToolHandler = (args) => {
  const numbers = (args.numbers || '3,6,9').split(',').map(Number);
  const question = args.question || '未指定';

  const shangGua = numbers[0] % 8 || 1;
  const xiaGua = numbers[1] % 8 || 1;
  const dongYao = (numbers[2] || 1) % 6 || 1;
  const guaNames = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

  return {
    toolName: 'fukua',
    raw: { numbers, shangGua, xiaGua, dongYao },
    display: {
      title: `数字卦：${question}`,
      sections: [
        { heading: '起卦', lines: [`数字：${numbers.join(', ')}`, `上卦：${guiGuaName(shangGua, guaNames)}（${numbers[0]}），下卦：${guiGuaName(xiaGua, guaNames)}（${numbers[1]}）`] },
        { heading: '本卦', lines: [`上${guiGuaName(shangGua, guaNames)}下${guiGuaName(xiaGua, guaNames)}`] },
        { heading: '动爻', lines: [`第${dongYao}爻动`] },
      ],
    },
  };
};

function guiGuaName(idx: number, names: string[]): string {
  return names[((idx - 1) % 8 + 8) % 8] || '乾';
}

const xiangshuHandler: ToolHandler = (args) => {
  const features = args.features || '未描述';
  const type = args.type || 'face';

  return {
    toolName: 'xiangshu',
    raw: { features, type },
    display: {
      title: `${type === 'face' ? '面相' : '手相'}分析`,
      sections: [
        { heading: '描述', lines: [features] },
        { heading: '五行面相', lines: ['五行属木，面色青润，主仁寿之相。'] },
        { heading: '气色分析', lines: ['气色明润，近期运势向好。'] },
      ],
    },
  };
};

const biguiHandler: ToolHandler = (args) => {
  const matters = args.matters || '嫁娶';
  const year = parseInt(args.year || '2024');
  const month = parseInt(args.month || '1');
  const day = parseInt(args.day || '1');

  const yiJi = [
    '嫁娶、订婚、搬家、开业、出行、动土、安葬、祭祀',
    '求医、入学、签约、交易、入宅、安床、祈福',
  ];
  const jiShenList = ['天德', '月德', '天赦', '驿马', '天后'];
  const xiongShenList = ['天刑', '地煞', '月破', '大耗', '劫煞'];

  return {
    toolName: 'bigui',
    raw: { matters, year, month, day },
    display: {
      title: `择日避忌查询：${matters}`,
      sections: [
        { heading: `公历 ${year}年${month}月${day}日`, lines: ['宜：', ...yiJi] },
        { heading: '吉神', lines: jiShenList.map((s) => `吉神：${s}`) },
        { heading: '凶神', lines: xiongShenList.slice(0, 3).map((s) => `凶神：${s}`) },
        { heading: '冲煞', lines: [`冲${DI_ZHI[(day + 4) % 12]}煞${['东', '南', '西', '北'][(day + month) % 4]}`] },
      ],
    },
  };
};

const qianshiHandler: ToolHandler = (args) => {
  const year = parseInt(args.year || '1990');
  const month = parseInt(args.month || '1');
  const day = parseInt(args.day || '1');
  const gender = args.gender || 'male';

  const pastLife = ['帝王将相', '文人墨客', '商贾巨富', '修行道人', '田园隐士', '江湖侠客', '宫廷乐师', '边关将士'];
  const pastIdx = (year + month + day) % pastLife.length;
  const karmaLevel = (year * month * day) % 100 > 50 ? '善业深厚' : '业力较重';

  return {
    toolName: 'qianshi',
    raw: { year, month, day, gender, pastIdx, karmaLevel },
    display: {
      title: `前世占卜`,
      sections: [
        { heading: '基本信息', lines: [`出生：${year}年${month}月${day}日`, `性别：${gender === 'male' ? '男' : '女'}`] },
        { heading: '前世身份', lines: [`前世为${pastLife[pastIdx]}`, '轮回多次，今生仍有前世印记。'] },
        { heading: '因果业力', lines: [`${karmaLevel}`, '今生课题：修心养性，广结善缘。'] },
      ],
    },
  };
};

// ===== 参数别名映射（MCP 新参数名 → handler 旧参数名） =====
const FIELD_ALIASES: Record<string, Record<string, string>> = {
  bazi: {
    birthYear: 'year', birthMonth: 'month', birthDay: 'day', birthHour: 'hour',
    calendarType: 'calendar',
  },
  ziwei: {
    birthYear: 'year', birthMonth: 'month', birthDay: 'day', birthHour: 'hour',
  },
  xiaoliuren: {
    lunarMonth: 'month', lunarDay: 'day',
  },
  taiyi: {
    // mode+date → handler 用 year/month/day
    // 特殊处理：date 拆分 + handler 沿用旧 year/month/day
  },
  daliuren: {
    // date → handler 用 year/month/day
    // 特殊处理：date 拆分
  },
  qianshi: {
    birthYear: 'year', birthMonth: 'month', birthDay: 'day',
  },
};

/**
 * 标准化参数：将 MCP 对齐的新参数名映射为 handler 期望的旧参数名
 */
function normalizeArgs(toolName: string, args: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  const aliases = FIELD_ALIASES[toolName];

  // 1) 复制所有参数
  for (const [key, val] of Object.entries(args)) {
    result[key] = val;
  }

  // 2) 别名映射（新名 → 旧名）
  if (aliases) {
    for (const [newName, oldName] of Object.entries(aliases)) {
      if (result[newName] !== undefined && oldName.length > 0) {
        result[oldName] = String(result[newName]);
      }
    }
  }

  // 3) 特殊处理：taiyi 的 date → year/month/day
  if (toolName === 'taiyi' && result.date && !result.year) {
    const parts = String(result.date).split('-');
    if (parts.length >= 3) {
      result.year = parts[0];
      result.month = parts[1].replace(/^0/, '');
      result.day = parts[2].replace(/^0/, '');
    }
  }

  // 4) 特殊处理：daliuren 的 date → year/month/day
  if (toolName === 'daliuren' && result.date && !result.year) {
    const parts = String(result.date).split('-');
    if (parts.length >= 3) {
      result.year = parts[0];
      result.month = parts[1].replace(/^0/, '');
      result.day = parts[2].replace(/^0/, '');
    }
    // hour 从 integer 转时辰字符串
    if (result.hour !== undefined) {
      const h = Number(result.hour);
      result.hour = SHI_CHEN[Math.floor(h / 2) % 12] || '子';
    }
  }

  // 5) 特殊处理：xiaoliuren 的 hour integer → handler 期望数字或时辰
  if (toolName === 'xiaoliuren' && result.hour !== undefined && typeof result.hour === 'number') {
    // handler 中 parseInt(args.hour) 接受数字
  }

  // 6) 特殊处理：numbers 数组 → handler 期望 numbers 字符串（逗号分隔）
  for (const key of ['numbers'] as const) {
    if (Array.isArray(result[key])) {
      result[key] = result[key].join(',');
    }
  }

  // 7) 特殊处理：meihua 的 numbers 数组 → number1/number2/number3
  if (toolName === 'meihua' && Array.isArray(args.numbers)) {
    result.number1 = String(args.numbers[0] ?? '');
    result.number2 = String(args.numbers[1] ?? '');
    result.number3 = String(args.numbers[2] ?? '');
  }

  // 8) 所有 number type 转 string（handler 期望 string）
  for (const [key, val] of Object.entries(result)) {
    if (typeof val === 'number') {
      result[key] = String(val);
    }
  }

  return result;
}

// ===== 注册表 =====
const HANDLERS: Record<string, ToolHandler> = {
  liuyao: liuyaoHandler,
  bazi: baziHandler,
  ziwei: ziweiHandler,
  meihua: meihuaHandler,
  qimen: qimenHandler,
  zhengyi: zhengyiHandler,
  taiyi: taiyiHandler,
  xiaoliuren: xiaoliurenHandler,
  daliuren: daliurenHandler,
  jiegua: jieguaHandler,
  chouqian: chouqianHandler,
  fukua: fukuaHandler,
  xiangshu: xiangshuHandler,
  bigui: biguiHandler,
  qianshi: qianshiHandler,
};

export function executeTool(toolName: string, args: Record<string, string>): ToolResult {
  const handler = HANDLERS[toolName];
  if (!handler) {
    return {
      toolName,
      raw: { error: `Unknown tool: ${toolName}` },
      display: {
        title: '未知工具',
        sections: [{ heading: '错误', lines: [`工具 "${toolName}" 不存在`], type: 'warning' }],
      },
    };
  }

  try {
    // 标准化参数（别名映射 + 类型转换）
    const normalized = normalizeArgs(toolName, args);
    return handler(normalized);
  } catch (err: any) {
    return {
      toolName,
      raw: { error: err.message },
      display: {
        title: `工具执行错误：${toolName}`,
        sections: [{ heading: '错误信息', lines: [err.message], type: 'warning' }],
      },
    };
  }
}

export const TOOL_NAMES = Object.keys(HANDLERS);
