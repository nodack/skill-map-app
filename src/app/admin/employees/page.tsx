'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import EmployeeCard from '@/components/EmployeeCard';
import RankBadge from '@/components/RankBadge';
import ScoreInput from '@/components/ScoreInput';
import { calculateAverageScore, calculateRank, skillCategories } from '@/data/mockData';
import { SkillEvaluation, Employee } from '@/types';

export default function AdminEmployeesPage() {
  const router = useRouter();
  const { currentUser, allEmployees, evaluations, updateEvaluation } = useApp();
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [localEvaluation, setLocalEvaluation] = useState<SkillEvaluation | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    } else if (!currentUser.isAdmin) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (selectedEmployee) {
      const evaluation = evaluations.find(e => e.employeeId === selectedEmployee.id);
      if (evaluation) {
        setLocalEvaluation(JSON.parse(JSON.stringify(evaluation)));
      }
    }
  }, [selectedEmployee, evaluations]);

  if (!currentUser || !currentUser.isAdmin) return null;

  // 従業員検索フィルタ
  const filteredEmployees = allEmployees.filter(emp =>
    emp.name.includes(searchQuery) ||
    emp.nameKana.includes(searchQuery) ||
    emp.position.includes(searchQuery)
  );

  // スコア更新（管理者評価）
  const handleManagerScoreChange = (categoryId: string, subItemId: string, newScore: number) => {
    setLocalEvaluation(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        categories: prev.categories.map(cat => {
          if (cat.id !== categoryId) return cat;
          return {
            ...cat,
            subItems: cat.subItems.map(item => {
              if (item.id !== subItemId) return item;
              return { ...item, managerScore: newScore };
            }),
          };
        }),
      };
    });
  };

  // 保存
  const handleSave = async () => {
    if (!localEvaluation) return;

    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    updateEvaluation({
      ...localEvaluation,
      evaluationDate: new Date().toISOString().split('T')[0],
    });

    setIsSaving(false);
    setShowSaveSuccess(true);

    setTimeout(() => {
      setShowSaveSuccess(false);
    }, 2000);
  };

  const selectedCategory = selectedCategoryId && localEvaluation
    ? localEvaluation.categories.find(c => c.id === selectedCategoryId)
    : null;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-6">
      <Header title="従業員管理" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {!selectedEmployee ? (
          <>
            {/* 検索 */}
            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="従業員を検索..."
                  className="input pl-10"
                />
                <svg
                  className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* 従業員一覧 */}
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              従業員一覧（{filteredEmployees.length}名）
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredEmployees.map((employee, index) => {
                const evaluation = evaluations.find(e => e.employeeId === employee.id);
                return (
                  <div
                    key={employee.id}
                    className="animate-fadeIn"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <EmployeeCard
                      employee={employee}
                      evaluation={evaluation}
                      onClick={() => setSelectedEmployee(employee)}
                    />
                  </div>
                );
              })}
            </div>
          </>
        ) : !selectedCategory ? (
          <>
            {/* 従業員詳細 */}
            <button
              onClick={() => {
                setSelectedEmployee(null);
                setLocalEvaluation(null);
              }}
              className="flex items-center gap-2 text-[#3d5a80] mb-4 hover:underline"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              従業員一覧に戻る
            </button>

            {localEvaluation && (
              <>
                {/* 従業員情報 */}
                <div className="card p-4 mb-4 animate-fadeIn">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                      style={{ backgroundColor: selectedEmployee.avatarColor }}
                    >
                      {selectedEmployee.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-gray-800">{selectedEmployee.name}</h2>
                      <p className="text-gray-500">{selectedEmployee.position}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 bg-[#3d5a80]/10 text-[#3d5a80] rounded-full">
                          {selectedEmployee.role}
                        </span>
                        <span className="text-xs text-gray-400">{selectedEmployee.age}歳</span>
                      </div>
                    </div>
                    {(() => {
                      const selfAvg = calculateAverageScore(localEvaluation, 'self');
                      const managerAvg = calculateAverageScore(localEvaluation, 'manager');
                      const rank = calculateRank((selfAvg + managerAvg) / 2);
                      return <RankBadge level={rank.level} subLevel={rank.subLevel} color={rank.color} size="md" />;
                    })()}
                  </div>
                </div>

                {/* カテゴリ選択 */}
                <h3 className="text-lg font-bold text-gray-800 mb-4">管理者評価を入力</h3>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {skillCategories.map((category, index) => {
                    const evalCategory = localEvaluation.categories.find(c => c.id === category.id);
                    const avgManager = evalCategory
                      ? evalCategory.subItems.reduce((sum, item) => sum + item.managerScore, 0) / evalCategory.subItems.length
                      : 0;

                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategoryId(category.id)}
                        className="card p-4 text-left hover:shadow-md transition-all hover:-translate-y-1 animate-fadeIn"
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="text-xs text-[#4ecdc4] font-medium">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <h3 className="font-bold text-gray-800">{category.name}</h3>
                          </div>
                          <span className="text-lg font-bold text-[#3d5a80]">{avgManager.toFixed(1)}</span>
                        </div>
                        <p className="text-xs text-gray-500">{category.description}</p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            {/* カテゴリ詳細評価入力 */}
            <button
              onClick={() => setSelectedCategoryId(null)}
              className="flex items-center gap-2 text-[#3d5a80] mb-4 hover:underline"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              カテゴリ一覧に戻る
            </button>

            <div className="card p-4 mb-4 animate-fadeIn">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: selectedEmployee.avatarColor }}
                >
                  {selectedEmployee.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-800">{selectedEmployee.name}</p>
                  <p className="text-sm text-gray-500">{selectedCategory.name}</p>
                </div>
              </div>
            </div>

            {/* サブ項目入力 */}
            <div className="space-y-4">
              {selectedCategory.subItems.map((item, index) => (
                <div
                  key={item.id}
                  className="card p-4 animate-slideIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <h3 className="font-medium text-gray-800 mb-4">{item.name}</h3>

                  {/* 自己評価表示 */}
                  <div className="mb-4 p-3 bg-[#4ecdc4]/10 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">自己評価（参考）</span>
                      <span className="text-lg font-bold text-[#4ecdc4]">{item.selfScore}</span>
                    </div>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3, 4, 5].map((score) => (
                        <div
                          key={score}
                          className={`flex-1 h-2 rounded-full ${
                            score <= item.selfScore ? 'bg-[#4ecdc4]' : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* 管理者評価入力 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      管理者評価を入力
                    </label>
                    <ScoreInput
                      value={item.managerScore}
                      onChange={(value) => handleManagerScoreChange(selectedCategoryId!, item.id, value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* 保存ボタン */}
      {selectedEmployee && localEvaluation && (
        <div className="fixed bottom-16 md:bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-7xl mx-auto">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`
                w-full py-3 rounded-lg font-bold text-white transition-all
                ${isSaving ? 'bg-gray-400' : 'bg-[#3d5a80] hover:bg-[#2c4560]'}
              `}
            >
              {isSaving ? '保存中...' : '保存する'}
            </button>
          </div>
        </div>
      )}

      {/* 保存成功メッセージ */}
      {showSaveSuccess && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fadeIn z-50">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            保存しました
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
