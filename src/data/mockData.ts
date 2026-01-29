import { Employee, SkillCategory, SkillEvaluation } from '@/types';

// 従業員データ（社員名簿PDFより）
export const employees: Employee[] = [
  {
    id: 'E001',
    name: '川野 善輝',
    nameKana: 'かわの よしてる',
    role: '電工',
    age: 46,
    joinYear: 2002,
    position: '職長・主任技術者',
    qualifications: ['普通免許', '電気工事士1種', '電気工事士2種'],
    avatarColor: '#3d5a80',
  },
  {
    id: 'E002',
    name: '川野 善行',
    nameKana: 'かわの よしゆき',
    role: '電工',
    age: 73,
    joinYear: 1975,
    position: '顧問',
    qualifications: ['普通免許', '電気工事士1種', '電気工事士2種'],
    avatarColor: '#5c7a99',
  },
  {
    id: 'E003',
    name: '山下 大輝',
    nameKana: 'やました だいき',
    role: '電工',
    age: 33,
    joinYear: 2015,
    position: '職長・主任技術者',
    qualifications: ['普通免許', '電気工事士1種', '電気工事士2種'],
    avatarColor: '#4ecdc4',
  },
  {
    id: 'E004',
    name: '楠原 将光',
    nameKana: 'くすはら まさみつ',
    role: '電工',
    age: 30,
    joinYear: 2018,
    position: '一般',
    qualifications: ['普通免許', '電気工事士1種', '電気工事士2種'],
    avatarColor: '#45b7aa',
  },
  {
    id: 'E005',
    name: '姫野 倫平',
    nameKana: 'ひめの りんぺい',
    role: '電工',
    age: 30,
    joinYear: 2018,
    position: '一般',
    qualifications: ['普通免許', '電気工事士1種', '電気工事士2種'],
    avatarColor: '#6b8f71',
  },
  {
    id: 'E006',
    name: '上西 祐輝',
    nameKana: 'うえにし ゆうき',
    role: '電工',
    age: 27,
    joinYear: 2020,
    position: '一般',
    qualifications: ['普通免許'],
    avatarColor: '#7c9885',
  },
  {
    id: 'E007',
    name: '小島 崇則',
    nameKana: 'こじま たかのり',
    role: '電工',
    age: 48,
    joinYear: 2005,
    position: '一般',
    qualifications: ['普通免許', '電気工事士1種', '電気工事士2種'],
    avatarColor: '#5a7d65',
  },
  {
    id: 'E008',
    name: '田内 柊哉',
    nameKana: 'たのうち とうや',
    role: '電工',
    age: 24,
    joinYear: 2022,
    position: '一般',
    qualifications: ['普通免許'],
    avatarColor: '#8ba888',
  },
  {
    id: 'E009',
    name: '黒田 佳利',
    nameKana: 'くろだ よしとし',
    role: '電工',
    age: 60,
    joinYear: 1990,
    position: '一般',
    qualifications: ['普通免許', '高所作業', '玉掛'],
    avatarColor: '#4a6670',
  },
  {
    id: 'E010',
    name: '川野 湧輝',
    nameKana: 'かわの ゆうき',
    role: '電工',
    age: 24,
    joinYear: 2023,
    position: '一般',
    qualifications: ['普通免許'],
    avatarColor: '#6b9080',
  },
  {
    id: 'E011',
    name: '川野 晴輝',
    nameKana: 'かわの はるき',
    role: '電工',
    age: 21,
    joinYear: 2024,
    position: '一般',
    qualifications: ['普通免許'],
    avatarColor: '#7aa095',
  },
];

// スキルカテゴリの定義（15大項目）
export const skillCategories: SkillCategory[] = [
  {
    id: 'CAT01',
    name: '電気工事基礎',
    description: '電気工事の基本知識と技術',
    subItems: [
      { id: 'CAT01-01', name: '電気理論の理解', selfScore: 0, managerScore: 0 },
      { id: 'CAT01-02', name: '工具の正しい使用', selfScore: 0, managerScore: 0 },
      { id: 'CAT01-03', name: '材料の知識', selfScore: 0, managerScore: 0 },
      { id: 'CAT01-04', name: '図面の読解', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT02',
    name: '配線工事',
    description: '各種配線作業の技術',
    subItems: [
      { id: 'CAT02-01', name: 'ケーブル配線', selfScore: 0, managerScore: 0 },
      { id: 'CAT02-02', name: '端子処理', selfScore: 0, managerScore: 0 },
      { id: 'CAT02-03', name: '接続・圧着', selfScore: 0, managerScore: 0 },
      { id: 'CAT02-04', name: '絶縁処理', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT03',
    name: '配管工事',
    description: '電線管・ダクト工事の技術',
    subItems: [
      { id: 'CAT03-01', name: '金属管工事', selfScore: 0, managerScore: 0 },
      { id: 'CAT03-02', name: 'PF管・CD管工事', selfScore: 0, managerScore: 0 },
      { id: 'CAT03-03', name: 'ダクト工事', selfScore: 0, managerScore: 0 },
      { id: 'CAT03-04', name: 'ケーブルラック', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT04',
    name: '機器取付',
    description: '各種電気機器の設置技術',
    subItems: [
      { id: 'CAT04-01', name: '照明器具', selfScore: 0, managerScore: 0 },
      { id: 'CAT04-02', name: 'コンセント・スイッチ', selfScore: 0, managerScore: 0 },
      { id: 'CAT04-03', name: '分電盤', selfScore: 0, managerScore: 0 },
      { id: 'CAT04-04', name: 'エアコン', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT05',
    name: '制御盤',
    description: '制御盤の組立・配線技術',
    subItems: [
      { id: 'CAT05-01', name: '盤内配線', selfScore: 0, managerScore: 0 },
      { id: 'CAT05-02', name: '制御回路の理解', selfScore: 0, managerScore: 0 },
      { id: 'CAT05-03', name: 'PLCの基礎', selfScore: 0, managerScore: 0 },
      { id: 'CAT05-04', name: '試運転調整', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT06',
    name: '高圧工事',
    description: '高圧受変電設備の技術',
    subItems: [
      { id: 'CAT06-01', name: 'キュービクル', selfScore: 0, managerScore: 0 },
      { id: 'CAT06-02', name: '高圧ケーブル', selfScore: 0, managerScore: 0 },
      { id: 'CAT06-03', name: '保護協調', selfScore: 0, managerScore: 0 },
      { id: 'CAT06-04', name: '絶縁耐力試験', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT07',
    name: '計装工事',
    description: '計測・制御機器の設置技術',
    subItems: [
      { id: 'CAT07-01', name: 'センサー取付', selfScore: 0, managerScore: 0 },
      { id: 'CAT07-02', name: '計器配線', selfScore: 0, managerScore: 0 },
      { id: 'CAT07-03', name: 'キャリブレーション', selfScore: 0, managerScore: 0 },
      { id: 'CAT07-04', name: 'ループチェック', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT08',
    name: '通信設備',
    description: 'LAN・電話設備の技術',
    subItems: [
      { id: 'CAT08-01', name: 'LAN配線', selfScore: 0, managerScore: 0 },
      { id: 'CAT08-02', name: '光ファイバー', selfScore: 0, managerScore: 0 },
      { id: 'CAT08-03', name: '電話設備', selfScore: 0, managerScore: 0 },
      { id: 'CAT08-04', name: 'インターホン', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT09',
    name: '防災設備',
    description: '火災報知・非常設備の技術',
    subItems: [
      { id: 'CAT09-01', name: '自火報設備', selfScore: 0, managerScore: 0 },
      { id: 'CAT09-02', name: '非常照明', selfScore: 0, managerScore: 0 },
      { id: 'CAT09-03', name: '誘導灯', selfScore: 0, managerScore: 0 },
      { id: 'CAT09-04', name: '非常放送', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT10',
    name: '空調設備電気',
    description: '空調関連の電気工事技術',
    subItems: [
      { id: 'CAT10-01', name: 'エアコン電源', selfScore: 0, managerScore: 0 },
      { id: 'CAT10-02', name: '換気設備', selfScore: 0, managerScore: 0 },
      { id: 'CAT10-03', name: 'ビルマルチ', selfScore: 0, managerScore: 0 },
      { id: 'CAT10-04', name: '中央監視連動', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT11',
    name: '安全管理',
    description: '安全意識と管理能力',
    subItems: [
      { id: 'CAT11-01', name: 'KY活動', selfScore: 0, managerScore: 0 },
      { id: 'CAT11-02', name: '保護具使用', selfScore: 0, managerScore: 0 },
      { id: 'CAT11-03', name: '活線作業', selfScore: 0, managerScore: 0 },
      { id: 'CAT11-04', name: '高所作業', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT12',
    name: '品質管理',
    description: '品質意識と検査能力',
    subItems: [
      { id: 'CAT12-01', name: '自主検査', selfScore: 0, managerScore: 0 },
      { id: 'CAT12-02', name: '測定器使用', selfScore: 0, managerScore: 0 },
      { id: 'CAT12-03', name: '記録作成', selfScore: 0, managerScore: 0 },
      { id: 'CAT12-04', name: '不具合対応', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT13',
    name: '工程管理',
    description: '段取りと進捗管理能力',
    subItems: [
      { id: 'CAT13-01', name: '作業計画', selfScore: 0, managerScore: 0 },
      { id: 'CAT13-02', name: '材料手配', selfScore: 0, managerScore: 0 },
      { id: 'CAT13-03', name: '他業種調整', selfScore: 0, managerScore: 0 },
      { id: 'CAT13-04', name: '報告・連絡', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT14',
    name: '原価管理',
    description: 'コスト意識と管理能力',
    subItems: [
      { id: 'CAT14-01', name: '材料ロス削減', selfScore: 0, managerScore: 0 },
      { id: 'CAT14-02', name: '作業効率化', selfScore: 0, managerScore: 0 },
      { id: 'CAT14-03', name: '追加工事把握', selfScore: 0, managerScore: 0 },
      { id: 'CAT14-04', name: '予算意識', selfScore: 0, managerScore: 0 },
    ],
  },
  {
    id: 'CAT15',
    name: 'コミュニケーション',
    description: '対人スキルとチームワーク',
    subItems: [
      { id: 'CAT15-01', name: '報連相', selfScore: 0, managerScore: 0 },
      { id: 'CAT15-02', name: '後輩指導', selfScore: 0, managerScore: 0 },
      { id: 'CAT15-03', name: '顧客対応', selfScore: 0, managerScore: 0 },
      { id: 'CAT15-04', name: 'チームワーク', selfScore: 0, managerScore: 0 },
    ],
  },
];

// サンプル評価データ生成関数
const generateRandomScore = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// 従業員ごとのサンプル評価データを生成
export const generateSampleEvaluation = (employeeId: string, baseLevel: number): SkillEvaluation => {
  const categories = skillCategories.map(category => ({
    ...category,
    subItems: category.subItems.map(item => ({
      ...item,
      selfScore: Math.min(5, Math.max(0, generateRandomScore(baseLevel - 1, baseLevel + 1))),
      managerScore: Math.min(5, Math.max(0, generateRandomScore(baseLevel - 1, baseLevel + 1))),
    })),
  }));

  return {
    employeeId,
    evaluationDate: '2025-01-15',
    categories,
  };
};

// 各従業員の初期評価データ（経験年数に基づいたベースレベル）
export const initialEvaluations: SkillEvaluation[] = [
  generateSampleEvaluation('E001', 4), // 川野善輝 - 職長
  generateSampleEvaluation('E002', 5), // 川野善行 - ベテラン
  generateSampleEvaluation('E003', 4), // 山下大輝 - 職長
  generateSampleEvaluation('E004', 3), // 楠原将光
  generateSampleEvaluation('E005', 3), // 姫野倫平
  generateSampleEvaluation('E006', 2), // 上西祐輝
  generateSampleEvaluation('E007', 4), // 小島崇則 - ベテラン
  generateSampleEvaluation('E008', 2), // 田内柊哉
  generateSampleEvaluation('E009', 4), // 黒田佳利 - ベテラン
  generateSampleEvaluation('E010', 1), // 川野湧輝 - 新人
  generateSampleEvaluation('E011', 1), // 川野晴輝 - 新人
];

// ランク計算関数
export const calculateRank = (averageScore: number): { level: string; subLevel: string; color: string } => {
  if (averageScore >= 4.5) return { level: 'S', subLevel: '上', color: '#FFD700' };
  if (averageScore >= 4.0) return { level: 'S', subLevel: '下', color: '#FFC107' };
  if (averageScore >= 3.5) return { level: 'A', subLevel: '上', color: '#4CAF50' };
  if (averageScore >= 3.0) return { level: 'A', subLevel: '下', color: '#8BC34A' };
  if (averageScore >= 2.5) return { level: 'B', subLevel: '上', color: '#2196F3' };
  if (averageScore >= 2.0) return { level: 'B', subLevel: '下', color: '#03A9F4' };
  if (averageScore >= 1.5) return { level: 'C', subLevel: '上', color: '#FF9800' };
  if (averageScore >= 1.0) return { level: 'C', subLevel: '下', color: '#FFC107' };
  if (averageScore >= 0.5) return { level: 'D', subLevel: '上', color: '#f44336' };
  return { level: 'D', subLevel: '下', color: '#E91E63' };
};

// 平均スコア計算
export const calculateAverageScore = (evaluation: SkillEvaluation, type: 'self' | 'manager'): number => {
  let totalScore = 0;
  let totalItems = 0;

  evaluation.categories.forEach(category => {
    category.subItems.forEach(item => {
      totalScore += type === 'self' ? item.selfScore : item.managerScore;
      totalItems++;
    });
  });

  return totalItems > 0 ? totalScore / totalItems : 0;
};

// カテゴリ別平均スコア計算
export const calculateCategoryAverages = (evaluation: SkillEvaluation): { name: string; self: number; manager: number }[] => {
  return evaluation.categories.map(category => {
    const selfTotal = category.subItems.reduce((sum, item) => sum + item.selfScore, 0);
    const managerTotal = category.subItems.reduce((sum, item) => sum + item.managerScore, 0);
    const itemCount = category.subItems.length;

    return {
      name: category.name,
      self: itemCount > 0 ? selfTotal / itemCount : 0,
      manager: itemCount > 0 ? managerTotal / itemCount : 0,
    };
  });
};
