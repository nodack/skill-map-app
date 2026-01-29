'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Employee, SkillEvaluation, UserSession, EvaluationHistory, SkillGoal } from '@/types';
import { employees, initialEvaluations } from '@/data/mockData';

interface AppContextType {
  // ユーザーセッション
  currentUser: UserSession | null;
  setCurrentUser: (user: UserSession | null) => void;

  // 従業員データ
  allEmployees: Employee[];

  // 評価データ
  evaluations: SkillEvaluation[];
  updateEvaluation: (evaluation: SkillEvaluation, saveToHistory?: boolean) => void;

  // 評価履歴
  evaluationHistory: EvaluationHistory[];
  getEmployeeHistory: (employeeId: string) => EvaluationHistory[];

  // 目標設定
  goals: SkillGoal[];
  addGoal: (goal: Omit<SkillGoal, 'id' | 'createdAt'>) => void;
  updateGoal: (goalId: string, updates: Partial<SkillGoal>) => void;
  deleteGoal: (goalId: string) => void;
  getEmployeeGoals: (employeeId: string) => SkillGoal[];

  // 選択中の従業員
  selectedEmployeeId: string | null;
  setSelectedEmployeeId: (id: string | null) => void;

  // 選択中のカテゴリ
  selectedCategoryId: string | null;
  setSelectedCategoryId: (id: string | null) => void;

  // ログアウト
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// サンプル履歴データを生成
const generateSampleHistory = (): EvaluationHistory[] => {
  const history: EvaluationHistory[] = [];
  const dates = ['2024-04-15', '2024-07-15', '2024-10-15', '2025-01-15'];

  employees.forEach(emp => {
    dates.forEach((date, index) => {
      const baseEval = initialEvaluations.find(e => e.employeeId === emp.id);
      if (!baseEval) return;

      // 過去の評価は現在より少し低めに設定
      const adjustment = (dates.length - index - 1) * 0.3;
      const categories = baseEval.categories.map(cat => ({
        ...cat,
        subItems: cat.subItems.map(item => ({
          ...item,
          selfScore: Math.max(0, Math.min(5, item.selfScore - adjustment + Math.random() * 0.5)),
          managerScore: Math.max(0, Math.min(5, item.managerScore - adjustment + Math.random() * 0.5)),
        })),
      }));

      history.push({
        id: `${emp.id}-${date}`,
        employeeId: emp.id,
        evaluationDate: date,
        categories,
        note: index === dates.length - 1 ? '最新の評価' : undefined,
      });
    });
  });

  return history;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [evaluations, setEvaluations] = useState<SkillEvaluation[]>(initialEvaluations);
  const [evaluationHistory, setEvaluationHistory] = useState<EvaluationHistory[]>([]);
  const [goals, setGoals] = useState<SkillGoal[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // LocalStorageからセッション復元
  useEffect(() => {
    const savedUser = localStorage.getItem('skillmap_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }

    const savedEvaluations = localStorage.getItem('skillmap_evaluations');
    if (savedEvaluations) {
      setEvaluations(JSON.parse(savedEvaluations));
    }

    const savedHistory = localStorage.getItem('skillmap_history');
    if (savedHistory) {
      setEvaluationHistory(JSON.parse(savedHistory));
    } else {
      // 初期サンプル履歴を生成
      const sampleHistory = generateSampleHistory();
      setEvaluationHistory(sampleHistory);
    }

    const savedGoals = localStorage.getItem('skillmap_goals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    }
  }, []);

  // セッション保存
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('skillmap_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  // 評価データ保存
  useEffect(() => {
    localStorage.setItem('skillmap_evaluations', JSON.stringify(evaluations));
  }, [evaluations]);

  // 履歴データ保存
  useEffect(() => {
    if (evaluationHistory.length > 0) {
      localStorage.setItem('skillmap_history', JSON.stringify(evaluationHistory));
    }
  }, [evaluationHistory]);

  // 目標データ保存
  useEffect(() => {
    localStorage.setItem('skillmap_goals', JSON.stringify(goals));
  }, [goals]);

  const updateEvaluation = (newEvaluation: SkillEvaluation, saveToHistory: boolean = true) => {
    // 現在の評価を履歴に保存
    if (saveToHistory) {
      const currentEval = evaluations.find(e => e.employeeId === newEvaluation.employeeId);
      if (currentEval) {
        const historyEntry: EvaluationHistory = {
          id: `${currentEval.employeeId}-${currentEval.evaluationDate}-${Date.now()}`,
          employeeId: currentEval.employeeId,
          evaluationDate: currentEval.evaluationDate,
          categories: JSON.parse(JSON.stringify(currentEval.categories)),
        };
        setEvaluationHistory(prev => [...prev, historyEntry]);
      }
    }

    setEvaluations(prev => {
      const index = prev.findIndex(e => e.employeeId === newEvaluation.employeeId);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = newEvaluation;
        return updated;
      }
      return [...prev, newEvaluation];
    });
  };

  const getEmployeeHistory = (employeeId: string): EvaluationHistory[] => {
    return evaluationHistory
      .filter(h => h.employeeId === employeeId)
      .sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime());
  };

  const addGoal = (goal: Omit<SkillGoal, 'id' | 'createdAt'>) => {
    const newGoal: SkillGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const updateGoal = (goalId: string, updates: Partial<SkillGoal>) => {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, ...updates } : g));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(prev => prev.filter(g => g.id !== goalId));
  };

  const getEmployeeGoals = (employeeId: string): SkillGoal[] => {
    return goals.filter(g => g.employeeId === employeeId);
  };

  const logout = () => {
    setCurrentUser(null);
    setSelectedEmployeeId(null);
    setSelectedCategoryId(null);
    localStorage.removeItem('skillmap_user');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        allEmployees: employees,
        evaluations,
        updateEvaluation,
        evaluationHistory,
        getEmployeeHistory,
        goals,
        addGoal,
        updateGoal,
        deleteGoal,
        getEmployeeGoals,
        selectedEmployeeId,
        setSelectedEmployeeId,
        selectedCategoryId,
        setSelectedCategoryId,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
