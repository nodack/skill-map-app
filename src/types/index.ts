// スキルカテゴリの型定義
export interface SkillSubItem {
  id: string;
  name: string;
  selfScore: number;      // 自己評価 (0-5)
  managerScore: number;   // 管理者評価 (0-5)
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  subItems: SkillSubItem[];
}

// 従業員の型定義
export interface Employee {
  id: string;
  name: string;
  nameKana: string;
  role: string;
  age: number;
  joinYear: number;
  position: string;
  qualifications: string[];
  avatarColor: string;
}

// 評価データの型定義
export interface SkillEvaluation {
  employeeId: string;
  evaluationDate: string;
  categories: SkillCategory[];
}

// ランク判定
export type RankLevel = 'S' | 'A' | 'B' | 'C' | 'D';
export type RankSubLevel = '上' | '下';

export interface Rank {
  level: RankLevel;
  subLevel: RankSubLevel;
  score: number;
}

// ユーザーセッション
export interface UserSession {
  employeeId: string;
  isAdmin: boolean;
  name: string;
}

// 評価履歴
export interface EvaluationHistory {
  id: string;
  employeeId: string;
  evaluationDate: string;
  categories: SkillCategory[];
  note?: string;
}

// 目標設定
export interface SkillGoal {
  id: string;
  employeeId: string;
  categoryId: string;
  subItemId: string;
  targetScore: number;
  currentScore: number;
  deadline: string;
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
  note?: string;
}
