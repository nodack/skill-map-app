'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { calculateAverageScore, calculateRank, skillCategories } from '@/data/mockData';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

export default function ReportPage() {
  const router = useRouter();
  const { currentUser, allEmployees, evaluations } = useApp();
  const [viewMode, setViewMode] = useState<'overview' | 'category' | 'rank'>('overview');

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    } else if (!currentUser.isAdmin) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  if (!currentUser || !currentUser.isAdmin) return null;

  // 全体統計
  const stats = {
    totalEmployees: allEmployees.length,
    averageScore: 0,
    rankDistribution: { S: 0, A: 0, B: 0, C: 0, D: 0 } as Record<string, number>,
    categoryAverages: [] as { name: string; self: number; manager: number }[],
  };

  let totalScore = 0;
  evaluations.forEach(evaluation => {
    const selfAvg = calculateAverageScore(evaluation, 'self');
    const managerAvg = calculateAverageScore(evaluation, 'manager');
    const overallAvg = (selfAvg + managerAvg) / 2;
    totalScore += overallAvg;

    const rank = calculateRank(overallAvg);
    stats.rankDistribution[rank.level] = (stats.rankDistribution[rank.level] || 0) + 1;
  });

  stats.averageScore = evaluations.length > 0 ? totalScore / evaluations.length : 0;

  // カテゴリ別平均
  stats.categoryAverages = skillCategories.map(category => {
    let selfTotal = 0;
    let managerTotal = 0;
    let count = 0;

    evaluations.forEach(evaluation => {
      const evalCategory = evaluation.categories.find(c => c.id === category.id);
      if (evalCategory) {
        evalCategory.subItems.forEach(item => {
          selfTotal += item.selfScore;
          managerTotal += item.managerScore;
          count++;
        });
      }
    });

    return {
      name: category.name,
      self: count > 0 ? selfTotal / count : 0,
      manager: count > 0 ? managerTotal / count : 0,
    };
  });

  // ランク別従業員リスト
  const employeesByRank = Object.entries(stats.rankDistribution)
    .map(([rank]) => ({
      rank,
      employees: allEmployees.filter(emp => {
        const evaluation = evaluations.find(e => e.employeeId === emp.id);
        if (!evaluation) return false;
        const selfAvg = calculateAverageScore(evaluation, 'self');
        const managerAvg = calculateAverageScore(evaluation, 'manager');
        const calcRank = calculateRank((selfAvg + managerAvg) / 2);
        return calcRank.level === rank;
      }),
    }))
    .filter(item => item.employees.length > 0);

  // 強みと課題の特定
  const sortedCategories = [...stats.categoryAverages].sort((a, b) => {
    const avgA = (a.self + a.manager) / 2;
    const avgB = (b.self + b.manager) / 2;
    return avgB - avgA;
  });

  const strengths = sortedCategories.slice(0, 3);
  const challenges = sortedCategories.slice(-3).reverse();

  // ギャップが大きいカテゴリ
  const gapCategories = [...stats.categoryAverages]
    .map(cat => ({ ...cat, gap: Math.abs(cat.manager - cat.self) }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  const rankColors: Record<string, string> = {
    S: '#FFD700',
    A: '#4CAF50',
    B: '#2196F3',
    C: '#FF9800',
    D: '#f44336',
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="レポート" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* タブ */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { id: 'overview', label: '全体概要' },
            { id: 'category', label: 'カテゴリ分析' },
            { id: 'rank', label: 'ランク分布' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id as typeof viewMode)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                viewMode === tab.id
                  ? 'bg-[#3d5a80] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {viewMode === 'overview' && (
          <>
            {/* 全体サマリー */}
            <div className="grid gap-4 md:grid-cols-4 mb-6">
              <div className="card p-4 text-center animate-fadeIn">
                <p className="text-3xl font-bold text-[#3d5a80]">{stats.totalEmployees}</p>
                <p className="text-sm text-gray-500">従業員数</p>
              </div>
              <div className="card p-4 text-center animate-fadeIn" style={{ animationDelay: '50ms' }}>
                <p className="text-3xl font-bold text-[#4ecdc4]">{stats.averageScore.toFixed(2)}</p>
                <p className="text-sm text-gray-500">全体平均スコア</p>
              </div>
              <div className="card p-4 text-center animate-fadeIn" style={{ animationDelay: '100ms' }}>
                <p className="text-3xl font-bold text-green-600">{stats.rankDistribution.S + stats.rankDistribution.A}</p>
                <p className="text-sm text-gray-500">S・Aランク</p>
              </div>
              <div className="card p-4 text-center animate-fadeIn" style={{ animationDelay: '150ms' }}>
                {(() => {
                  const avgRank = calculateRank(stats.averageScore);
                  return (
                    <p className="text-3xl font-bold" style={{ color: avgRank.color }}>
                      {avgRank.level}{avgRank.subLevel}
                    </p>
                  );
                })()}
                <p className="text-sm text-gray-500">平均ランク</p>
              </div>
            </div>

            {/* 全体レーダーチャート */}
            <div className="card p-4 mb-6 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">全体スキルマップ（平均）</h3>
              <RadarChart data={stats.categoryAverages} height={350} />
            </div>

            {/* 強みと課題 */}
            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <div className="card p-4 animate-fadeIn">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  組織の強み（上位3カテゴリ）
                </h3>
                <div className="space-y-3">
                  {strengths.map((cat, index) => (
                    <div key={index} className="p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800">{cat.name}</span>
                        <span className="text-lg font-bold text-green-600">
                          {((cat.self + cat.manager) / 2).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-4 animate-fadeIn">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </span>
                  課題（下位3カテゴリ）
                </h3>
                <div className="space-y-3">
                  {challenges.map((cat, index) => (
                    <div key={index} className="p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800">{cat.name}</span>
                        <span className="text-lg font-bold text-orange-600">
                          {((cat.self + cat.manager) / 2).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 評価ギャップ */}
            <div className="card p-4 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </span>
                自己評価と管理者評価のギャップ（上位3）
              </h3>
              <div className="space-y-3">
                {gapCategories.map((cat, index) => (
                  <div key={index} className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-800">{cat.name}</span>
                      <span className="text-sm text-blue-600">
                        差: {cat.gap.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <span className="text-[#4ecdc4]">自己: {cat.self.toFixed(1)}</span>
                      <span className="text-[#3d5a80]">管理者: {cat.manager.toFixed(1)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {viewMode === 'category' && (
          <>
            {/* カテゴリ別詳細 */}
            <div className="card p-4 mb-6 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">カテゴリ別スコア一覧</h3>
              <div className="space-y-4">
                {stats.categoryAverages.map((cat, index) => {
                  const avg = (cat.self + cat.manager) / 2;
                  const rank = calculateRank(avg);

                  return (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="px-2 py-1 rounded text-white text-xs font-bold"
                            style={{ backgroundColor: rank.color }}
                          >
                            {rank.level}
                          </span>
                          <span className="font-bold text-gray-800">{cat.name}</span>
                        </div>
                        <span className="text-xl font-bold text-gray-800">{avg.toFixed(2)}</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-16">自己評価</span>
                          <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#4ecdc4] rounded-full"
                              style={{ width: `${(cat.self / 5) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-[#4ecdc4] w-10">{cat.self.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 w-16">管理者</span>
                          <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#3d5a80] rounded-full"
                              style={{ width: `${(cat.manager / 5) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-[#3d5a80] w-10">{cat.manager.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {viewMode === 'rank' && (
          <>
            {/* ランク分布 */}
            <div className="card p-4 mb-6 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">ランク分布</h3>
              <div className="flex gap-2 mb-6">
                {['S', 'A', 'B', 'C', 'D'].map(rank => {
                  const count = stats.rankDistribution[rank] || 0;
                  const percentage = stats.totalEmployees > 0 ? (count / stats.totalEmployees) * 100 : 0;

                  return (
                    <div key={rank} className="flex-1 text-center">
                      <div
                        className="mx-auto w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mb-2"
                        style={{ backgroundColor: rankColors[rank] }}
                      >
                        {rank}
                      </div>
                      <p className="text-2xl font-bold text-gray-800">{count}</p>
                      <p className="text-xs text-gray-500">{percentage.toFixed(0)}%</p>
                    </div>
                  );
                })}
              </div>

              {/* 分布バー */}
              <div className="h-8 flex rounded-lg overflow-hidden">
                {['S', 'A', 'B', 'C', 'D'].map(rank => {
                  const count = stats.rankDistribution[rank] || 0;
                  const percentage = stats.totalEmployees > 0 ? (count / stats.totalEmployees) * 100 : 0;

                  return percentage > 0 ? (
                    <div
                      key={rank}
                      className="flex items-center justify-center text-white text-sm font-medium"
                      style={{ backgroundColor: rankColors[rank], width: `${percentage}%` }}
                    >
                      {percentage >= 10 && `${rank}`}
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            {/* ランク別従業員リスト */}
            <div className="space-y-4">
              {employeesByRank.map(({ rank, employees }) => (
                <div key={rank} className="card p-4 animate-fadeIn">
                  <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: rankColors[rank] }}
                    >
                      {rank}
                    </span>
                    ランク（{employees.length}名）
                  </h3>
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                    {employees.map(emp => {
                      const evaluation = evaluations.find(e => e.employeeId === emp.id);
                      if (!evaluation) return null;

                      const selfAvg = calculateAverageScore(evaluation, 'self');
                      const managerAvg = calculateAverageScore(evaluation, 'manager');
                      const overallAvg = (selfAvg + managerAvg) / 2;

                      return (
                        <div key={emp.id} className="p-3 bg-gray-50 rounded-lg flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                            style={{ backgroundColor: emp.avatarColor }}
                          >
                            {emp.name.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-800">{emp.name}</p>
                            <p className="text-xs text-gray-500">{emp.position}</p>
                          </div>
                          <span className="text-lg font-bold text-gray-800">{overallAvg.toFixed(1)}</span>
                        </div>
                      );
                    })}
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
