'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { ScoreBar } from '@/components/ScoreInput';
import { skillCategories } from '@/data/mockData';

export default function IndividualPage() {
  const router = useRouter();
  const { currentUser, evaluations } = useApp();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const currentEvaluation = evaluations.find(e => e.employeeId === currentUser.employeeId);

  if (!currentEvaluation) return null;

  const selectedCategory = selectedCategoryId
    ? currentEvaluation.categories.find(c => c.id === selectedCategoryId)
    : null;

  // カテゴリの平均スコアを計算
  const getCategoryAverage = (categoryId: string) => {
    const category = currentEvaluation.categories.find(c => c.id === categoryId);
    if (!category) return { self: 0, manager: 0 };
    const selfTotal = category.subItems.reduce((sum, item) => sum + item.selfScore, 0);
    const managerTotal = category.subItems.reduce((sum, item) => sum + item.managerScore, 0);
    const count = category.subItems.length;
    return {
      self: count > 0 ? selfTotal / count : 0,
      manager: count > 0 ? managerTotal / count : 0,
    };
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="個別確認" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {!selectedCategory ? (
          <>
            {/* カテゴリ一覧 */}
            <h2 className="text-lg font-bold text-gray-800 mb-4">スキルカテゴリを選択</h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {skillCategories.map((category, index) => {
                const avg = getCategoryAverage(category.id);
                const evalCategory = currentEvaluation.categories.find(c => c.id === category.id);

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
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#3d5a80]">
                          {((avg.self + avg.manager) / 2).toFixed(1)}
                        </p>
                        <p className="text-xs text-gray-500">平均</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">{category.description}</p>
                    <ScoreBar selfScore={avg.self} managerScore={avg.manager} showLabels={false} />
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* カテゴリ詳細 */}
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

            {/* サブ項目一覧 */}
            <div className="space-y-3">
              {selectedCategory.subItems.map((item, index) => (
                <div
                  key={item.id}
                  className="card p-4 animate-slideIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-800">{item.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">
                        差: <span className={item.managerScore - item.selfScore >= 0 ? 'text-green-600' : 'text-orange-600'}>
                          {item.managerScore - item.selfScore >= 0 ? '+' : ''}{item.managerScore - item.selfScore}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* スコア表示 */}
                  <div className="space-y-3">
                    {/* 自己評価 */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">自己評価</span>
                        <span className="text-lg font-bold text-[#4ecdc4]">{item.selfScore}</span>
                      </div>
                      <div className="flex gap-1">
                        {[0, 1, 2, 3, 4, 5].map((score) => (
                          <div
                            key={score}
                            className={`flex-1 h-3 rounded-full ${
                              score <= item.selfScore ? 'bg-[#4ecdc4]' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* 管理者評価 */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">管理者評価</span>
                        <span className="text-lg font-bold text-[#3d5a80]">{item.managerScore}</span>
                      </div>
                      <div className="flex gap-1">
                        {[0, 1, 2, 3, 4, 5].map((score) => (
                          <div
                            key={score}
                            className={`flex-1 h-3 rounded-full ${
                              score <= item.managerScore ? 'bg-[#3d5a80]' : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* スコア説明 */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#4ecdc4]/10 p-2 rounded">
                        <span className="text-gray-500">自己評価レベル:</span>
                        <span className="ml-1 font-medium text-[#4ecdc4]">
                          {['未経験', '初心者', '一人前', '熟練', '指導可', 'エキスパート'][item.selfScore]}
                        </span>
                      </div>
                      <div className="bg-[#3d5a80]/10 p-2 rounded">
                        <span className="text-gray-500">管理者評価レベル:</span>
                        <span className="ml-1 font-medium text-[#3d5a80]">
                          {['未経験', '初心者', '一人前', '熟練', '指導可', 'エキスパート'][item.managerScore]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
