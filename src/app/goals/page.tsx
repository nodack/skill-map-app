'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { skillCategories } from '@/data/mockData';
import { SkillGoal } from '@/types';

export default function GoalsPage() {
  const router = useRouter();
  const { currentUser, evaluations, getEmployeeGoals, addGoal, updateGoal, deleteGoal } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSubItemId, setSelectedSubItemId] = useState<string>('');
  const [targetScore, setTargetScore] = useState<number>(3);
  const [deadline, setDeadline] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const goals = getEmployeeGoals(currentUser.employeeId);
  const currentEvaluation = evaluations.find(e => e.employeeId === currentUser.employeeId);

  const filteredGoals = goals.filter(g => filter === 'all' || g.status === filter);

  const selectedCategory = skillCategories.find(c => c.id === selectedCategoryId);

  const handleAddGoal = () => {
    if (!selectedCategoryId || !selectedSubItemId || !deadline) return;

    const category = skillCategories.find(c => c.id === selectedCategoryId);
    const subItem = category?.subItems.find(s => s.id === selectedSubItemId);
    const evalCategory = currentEvaluation?.categories.find(c => c.id === selectedCategoryId);
    const evalItem = evalCategory?.subItems.find(s => s.id === selectedSubItemId);

    addGoal({
      employeeId: currentUser.employeeId,
      categoryId: selectedCategoryId,
      subItemId: selectedSubItemId,
      targetScore,
      currentScore: evalItem?.selfScore || 0,
      deadline,
      status: 'pending',
      note,
    });

    // Reset form
    setSelectedCategoryId('');
    setSelectedSubItemId('');
    setTargetScore(3);
    setDeadline('');
    setNote('');
    setShowAddModal(false);
  };

  const getGoalInfo = (goal: SkillGoal) => {
    const category = skillCategories.find(c => c.id === goal.categoryId);
    const subItem = category?.subItems.find(s => s.id === goal.subItemId);
    return { category, subItem };
  };

  const getStatusColor = (status: SkillGoal['status']) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-600';
      case 'in_progress': return 'bg-blue-100 text-blue-600';
      case 'completed': return 'bg-green-100 text-green-600';
    }
  };

  const getStatusLabel = (status: SkillGoal['status']) => {
    switch (status) {
      case 'pending': return '未着手';
      case 'in_progress': return '進行中';
      case 'completed': return '達成';
    }
  };

  const getProgress = (goal: SkillGoal) => {
    const evalCategory = currentEvaluation?.categories.find(c => c.id === goal.categoryId);
    const evalItem = evalCategory?.subItems.find(s => s.id === goal.subItemId);
    const current = evalItem?.selfScore || goal.currentScore;
    const progress = ((current - goal.currentScore) / (goal.targetScore - goal.currentScore)) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="目標設定" showBack />

      <main className="max-w-2xl mx-auto p-4 md:p-6">
        {/* 説明 */}
        <div className="card p-4 mb-6 bg-[#6b8f71]/10 border-[#6b8f71]/30 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#6b8f71] rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">スキル向上目標</h3>
              <p className="text-sm text-gray-600 mt-1">
                目標を設定して、計画的にスキルアップを目指しましょう。
              </p>
            </div>
          </div>
        </div>

        {/* 統計 */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="card p-3 text-center">
            <p className="text-2xl font-bold text-gray-800">{goals.length}</p>
            <p className="text-xs text-gray-500">目標数</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {goals.filter(g => g.status === 'in_progress').length}
            </p>
            <p className="text-xs text-gray-500">進行中</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-2xl font-bold text-green-600">
              {goals.filter(g => g.status === 'completed').length}
            </p>
            <p className="text-xs text-gray-500">達成</p>
          </div>
        </div>

        {/* フィルターと追加ボタン */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            {(['all', 'pending', 'in_progress', 'completed'] as const).map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  filter === status
                    ? 'bg-[#3d5a80] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {status === 'all' ? '全て' : getStatusLabel(status)}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="w-10 h-10 bg-[#4ecdc4] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#3db8b0] transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* 目標一覧 */}
        <div className="space-y-3">
          {filteredGoals.map((goal, index) => {
            const { category, subItem } = getGoalInfo(goal);
            const progress = getProgress(goal);
            const isOverdue = new Date(goal.deadline) < new Date() && goal.status !== 'completed';

            return (
              <div
                key={goal.id}
                className="card p-4 animate-fadeIn"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-[#4ecdc4] font-medium">{category?.name}</p>
                    <h3 className="font-bold text-gray-800">{subItem?.name}</h3>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(goal.status)}`}>
                    {getStatusLabel(goal.status)}
                  </span>
                </div>

                {/* 目標スコア */}
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">現在</span>
                    <span className="text-lg font-bold text-gray-800">{goal.currentScore}</span>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">目標</span>
                    <span className="text-lg font-bold text-[#4ecdc4]">{goal.targetScore}</span>
                  </div>
                </div>

                {/* プログレスバー */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">進捗</span>
                    <span className="text-xs font-medium text-gray-800">{progress.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#4ecdc4] rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* 期限 */}
                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-1 text-sm ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {goal.deadline}
                    {isOverdue && <span className="text-red-600 font-medium ml-1">期限超過</span>}
                  </div>
                  <div className="flex gap-2">
                    {goal.status !== 'completed' && (
                      <button
                        onClick={() => updateGoal(goal.id, {
                          status: goal.status === 'pending' ? 'in_progress' : 'completed'
                        })}
                        className="text-sm text-[#3d5a80] hover:underline"
                      >
                        {goal.status === 'pending' ? '開始' : '達成'}
                      </button>
                    )}
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="text-sm text-red-500 hover:underline"
                    >
                      削除
                    </button>
                  </div>
                </div>

                {goal.note && (
                  <p className="text-sm text-gray-500 mt-2 pt-2 border-t border-gray-100">
                    {goal.note}
                  </p>
                )}
              </div>
            );
          })}

          {filteredGoals.length === 0 && (
            <div className="card p-8 text-center text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {filter === 'all' ? '目標が設定されていません' : `${getStatusLabel(filter)}の目標はありません`}
            </div>
          )}
        </div>
      </main>

      {/* 目標追加モーダル */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-slideIn">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">新しい目標</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* カテゴリ選択 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    カテゴリ
                  </label>
                  <select
                    value={selectedCategoryId}
                    onChange={(e) => {
                      setSelectedCategoryId(e.target.value);
                      setSelectedSubItemId('');
                    }}
                    className="input"
                  >
                    <option value="">選択してください</option>
                    {skillCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* サブ項目選択 */}
                {selectedCategory && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      スキル項目
                    </label>
                    <select
                      value={selectedSubItemId}
                      onChange={(e) => setSelectedSubItemId(e.target.value)}
                      className="input"
                    >
                      <option value="">選択してください</option>
                      {selectedCategory.subItems.map(item => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* 目標スコア */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    目標スコア（1-5）
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(score => (
                      <button
                        key={score}
                        onClick={() => setTargetScore(score)}
                        className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                          targetScore === score
                            ? 'bg-[#4ecdc4] text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 期限 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    達成期限
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input"
                  />
                </div>

                {/* メモ */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    メモ（任意）
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="目標達成のための計画など"
                    className="input min-h-[80px]"
                  />
                </div>

                {/* 追加ボタン */}
                <button
                  onClick={handleAddGoal}
                  disabled={!selectedCategoryId || !selectedSubItemId || !deadline}
                  className={`w-full py-3 rounded-lg font-bold text-white transition-all ${
                    selectedCategoryId && selectedSubItemId && deadline
                      ? 'bg-[#3d5a80] hover:bg-[#2c4560]'
                      : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  目標を追加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
