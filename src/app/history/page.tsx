'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { EvaluationHistory } from '@/types';
import { calculateAverageScore, calculateRank } from '@/data/mockData';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

export default function HistoryPage() {
  const router = useRouter();
  const { currentUser, getEmployeeHistory, allEmployees } = useApp();
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const history = getEmployeeHistory(currentUser.employeeId);
  const currentEmployee = allEmployees.find(e => e.id === currentUser.employeeId);

  const selectedHistory = selectedHistoryId
    ? history.find(h => h.id === selectedHistoryId)
    : null;

  const getHistoryStats = (h: EvaluationHistory) => {
    let selfTotal = 0;
    let managerTotal = 0;
    let count = 0;

    h.categories.forEach(cat => {
      cat.subItems.forEach(item => {
        selfTotal += item.selfScore;
        managerTotal += item.managerScore;
        count++;
      });
    });

    const selfAvg = count > 0 ? selfTotal / count : 0;
    const managerAvg = count > 0 ? managerTotal / count : 0;
    const overallAvg = (selfAvg + managerAvg) / 2;
    const rank = calculateRank(overallAvg);

    return { selfAvg, managerAvg, overallAvg, rank };
  };

  const getCategoryAverages = (h: EvaluationHistory) => {
    return h.categories.map(cat => {
      const selfTotal = cat.subItems.reduce((sum, item) => sum + item.selfScore, 0);
      const managerTotal = cat.subItems.reduce((sum, item) => sum + item.managerScore, 0);
      const count = cat.subItems.length;

      return {
        name: cat.name,
        self: count > 0 ? selfTotal / count : 0,
        manager: count > 0 ? managerTotal / count : 0,
      };
    });
  };

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  };

  const compareHistories = compareIds.map(id => history.find(h => h.id === id)).filter(Boolean) as EvaluationHistory[];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="評価履歴" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {!selectedHistory && !compareMode ? (
          <>
            {/* 説明 */}
            <div className="card p-4 mb-6 bg-[#4ecdc4]/10 border-[#4ecdc4]/30 animate-fadeIn">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-[#4ecdc4] rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">評価履歴</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    過去の評価を確認し、成長の軌跡を振り返ることができます。
                  </p>
                </div>
              </div>
            </div>

            {/* 比較モード切替 */}
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setCompareMode(!compareMode)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  compareMode
                    ? 'bg-[#3d5a80] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {compareMode ? '比較モード終了' : '期間を比較'}
              </button>
            </div>

            {/* 履歴一覧 */}
            <h2 className="text-lg font-bold text-gray-800 mb-4">評価履歴一覧</h2>
            <div className="space-y-3">
              {history.map((h, index) => {
                const stats = getHistoryStats(h);
                const prevHistory = history[index + 1];
                const prevStats = prevHistory ? getHistoryStats(prevHistory) : null;
                const growth = prevStats ? stats.overallAvg - prevStats.overallAvg : 0;

                return (
                  <button
                    key={h.id}
                    onClick={() => setSelectedHistoryId(h.id)}
                    className="card p-4 w-full text-left hover:shadow-md transition-all animate-fadeIn"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">{h.evaluationDate}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-lg font-bold text-gray-800">
                            {stats.overallAvg.toFixed(1)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium`}
                            style={{ backgroundColor: stats.rank.color + '20', color: stats.rank.color }}
                          >
                            {stats.rank.level}{stats.rank.subLevel}
                          </span>
                          {growth !== 0 && (
                            <span className={`text-sm ${growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {growth > 0 ? '+' : ''}{growth.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">自己 / 管理者</p>
                          <p className="text-sm">
                            <span className="text-[#4ecdc4] font-medium">{stats.selfAvg.toFixed(1)}</span>
                            {' / '}
                            <span className="text-[#3d5a80] font-medium">{stats.managerAvg.toFixed(1)}</span>
                          </p>
                        </div>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {history.length === 0 && (
              <div className="card p-8 text-center text-gray-500">
                履歴データがありません
              </div>
            )}
          </>
        ) : selectedHistory ? (
          <>
            {/* 履歴詳細 */}
            <button
              onClick={() => setSelectedHistoryId(null)}
              className="flex items-center gap-2 text-[#3d5a80] mb-4 hover:underline"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              履歴一覧に戻る
            </button>

            <div className="card p-4 mb-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">評価日</p>
                  <p className="text-xl font-bold text-gray-800">{selectedHistory.evaluationDate}</p>
                </div>
                {(() => {
                  const stats = getHistoryStats(selectedHistory);
                  return (
                    <div
                      className="px-4 py-2 rounded-lg text-white font-bold"
                      style={{ backgroundColor: stats.rank.color }}
                    >
                      {stats.rank.level}{stats.rank.subLevel}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* レーダーチャート */}
            <div className="card p-4 mb-6 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">スキルマップ</h3>
              <RadarChart data={getCategoryAverages(selectedHistory)} height={350} />
            </div>

            {/* カテゴリ別スコア */}
            <div className="card p-4 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">カテゴリ別スコア</h3>
              <div className="space-y-3">
                {selectedHistory.categories.map((cat, index) => {
                  const selfAvg = cat.subItems.reduce((sum, item) => sum + item.selfScore, 0) / cat.subItems.length;
                  const managerAvg = cat.subItems.reduce((sum, item) => sum + item.managerScore, 0) / cat.subItems.length;

                  return (
                    <div key={cat.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800 text-sm">{cat.name}</span>
                        <span className="text-sm font-bold text-gray-800">
                          {((selfAvg + managerAvg) / 2).toFixed(1)}
                        </span>
                      </div>
                      <div className="flex gap-2 text-xs">
                        <span className="text-[#4ecdc4]">自己: {selfAvg.toFixed(1)}</span>
                        <span className="text-[#3d5a80]">管理者: {managerAvg.toFixed(1)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* 比較モード */}
            <button
              onClick={() => {
                setCompareMode(false);
                setCompareIds([]);
              }}
              className="flex items-center gap-2 text-[#3d5a80] mb-4 hover:underline"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              戻る
            </button>

            <p className="text-sm text-gray-600 mb-4">
              比較したい2つの期間を選択してください（{compareIds.length}/2選択中）
            </p>

            <div className="grid gap-3 md:grid-cols-2 mb-6">
              {history.map((h, index) => {
                const stats = getHistoryStats(h);
                const isSelected = compareIds.includes(h.id);

                return (
                  <button
                    key={h.id}
                    onClick={() => toggleCompare(h.id)}
                    className={`card p-4 text-left transition-all ${
                      isSelected ? 'ring-2 ring-[#3d5a80] bg-[#3d5a80]/5' : 'hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">{h.evaluationDate}</p>
                        <p className="text-lg font-bold text-gray-800">{stats.overallAvg.toFixed(1)}</p>
                      </div>
                      {isSelected && (
                        <div className="w-6 h-6 bg-[#3d5a80] rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {compareHistories.length === 2 && (
              <div className="card p-4 animate-fadeIn">
                <h3 className="font-bold text-gray-800 mb-4">比較結果</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {compareHistories.map((h, index) => {
                    const stats = getHistoryStats(h);
                    return (
                      <div key={h.id} className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500">{h.evaluationDate}</p>
                        <p className="text-2xl font-bold text-gray-800">{stats.overallAvg.toFixed(1)}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="text-center p-4 bg-[#4ecdc4]/10 rounded-lg">
                  <p className="text-sm text-gray-600">成長度</p>
                  {(() => {
                    const stats0 = getHistoryStats(compareHistories[0]);
                    const stats1 = getHistoryStats(compareHistories[1]);
                    const diff = stats0.overallAvg - stats1.overallAvg;
                    return (
                      <p className={`text-2xl font-bold ${diff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {diff >= 0 ? '+' : ''}{diff.toFixed(2)}
                      </p>
                    );
                  })()}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
