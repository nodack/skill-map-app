'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import ScoreInput from '@/components/ScoreInput';
import { skillCategories } from '@/data/mockData';
import { SkillEvaluation } from '@/types';

export default function InputPage() {
  const router = useRouter();
  const { currentUser, evaluations, updateEvaluation } = useApp();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [localEvaluation, setLocalEvaluation] = useState<SkillEvaluation | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (currentUser) {
      const evaluation = evaluations.find(e => e.employeeId === currentUser.employeeId);
      if (evaluation) {
        setLocalEvaluation(JSON.parse(JSON.stringify(evaluation)));
      }
    }
  }, [currentUser, evaluations]);

  if (!currentUser || !localEvaluation) return null;

  const selectedCategory = selectedCategoryId
    ? localEvaluation.categories.find(c => c.id === selectedCategoryId)
    : null;

  // スコア更新
  const handleScoreChange = (categoryId: string, subItemId: string, newScore: number) => {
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
              return { ...item, selfScore: newScore };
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

    // 保存処理（シミュレート）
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

  // カテゴリの完了状況
  const getCategoryProgress = (categoryId: string) => {
    const category = localEvaluation.categories.find(c => c.id === categoryId);
    if (!category) return { filled: 0, total: 0 };
    const filled = category.subItems.filter(item => item.selfScore > 0).length;
    return { filled, total: category.subItems.length };
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-6">
      <Header title="入力・修正" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {!selectedCategory ? (
          <>
            {/* 説明 */}
            <div className="card p-4 mb-4 bg-[#4ecdc4]/10 border-[#4ecdc4]/30 animate-fadeIn">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-[#4ecdc4] rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">自己評価の入力</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    各カテゴリを選択して、自己評価スコア（0-5）を入力してください。
                    入力後は「保存」ボタンを押して保存してください。
                  </p>
                </div>
              </div>
            </div>

            {/* カテゴリ一覧 */}
            <h2 className="text-lg font-bold text-gray-800 mb-4">カテゴリを選択</h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {skillCategories.map((category, index) => {
                const progress = getCategoryProgress(category.id);
                const isComplete = progress.filled === progress.total;

                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategoryId(category.id)}
                    className="card p-4 text-left hover:shadow-md transition-all hover:-translate-y-1 animate-fadeIn"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <span className="text-xs text-[#4ecdc4] font-medium">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-bold text-gray-800">{category.name}</h3>
                      </div>
                      {isComplete ? (
                        <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {progress.filled}/{progress.total}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-3">{category.description}</p>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${isComplete ? 'bg-green-500' : 'bg-[#4ecdc4]'}`}
                        style={{ width: `${(progress.filled / progress.total) * 100}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* カテゴリ詳細入力 */}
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
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs text-[#4ecdc4] font-medium">
                    {String(skillCategories.findIndex(c => c.id === selectedCategoryId) + 1).padStart(2, '0')}
                  </span>
                  <h2 className="text-xl font-bold text-gray-800">{selectedCategory.name}</h2>
                  <p className="text-sm text-gray-500 mt-1">{selectedCategory.description}</p>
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

                  {/* 管理者評価表示 */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">管理者評価（参考）</span>
                      <span className="text-lg font-bold text-[#3d5a80]">{item.managerScore}</span>
                    </div>
                    <div className="flex gap-1">
                      {[0, 1, 2, 3, 4, 5].map((score) => (
                        <div
                          key={score}
                          className={`flex-1 h-2 rounded-full ${
                            score <= item.managerScore ? 'bg-[#3d5a80]' : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* 自己評価入力 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      自己評価を入力
                    </label>
                    <ScoreInput
                      value={item.selfScore}
                      onChange={(value) => handleScoreChange(selectedCategoryId!, item.id, value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* 保存ボタン（固定フッター） */}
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
            {isSaving ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                保存中...
              </span>
            ) : (
              '保存する'
            )}
          </button>
        </div>
      </div>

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
