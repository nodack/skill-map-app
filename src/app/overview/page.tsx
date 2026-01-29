'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import RankBadge, { RankLegend } from '@/components/RankBadge';
import { calculateAverageScore, calculateRank, calculateCategoryAverages } from '@/data/mockData';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

export default function OverviewPage() {
  const router = useRouter();
  const { currentUser, allEmployees, evaluations, setSelectedEmployeeId } = useApp();
  const [viewMode, setViewMode] = useState<'self' | 'compare'>('compare');
  const [selectedCompareId, setSelectedCompareId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const currentEmployee = allEmployees.find(e => e.id === currentUser.employeeId);
  const currentEvaluation = evaluations.find(e => e.employeeId === currentUser.employeeId);

  if (!currentEmployee || !currentEvaluation) return null;

  const selfAvg = calculateAverageScore(currentEvaluation, 'self');
  const managerAvg = calculateAverageScore(currentEvaluation, 'manager');
  const overallAvg = (selfAvg + managerAvg) / 2;
  const rank = calculateRank(overallAvg);
  const categoryData = calculateCategoryAverages(currentEvaluation);

  // 比較対象の従業員データ
  const compareEmployee = selectedCompareId ? allEmployees.find(e => e.id === selectedCompareId) : null;
  const compareEvaluation = selectedCompareId ? evaluations.find(e => e.employeeId === selectedCompareId) : null;

  // ギャップ分析
  const gapAnalysis = categoryData.map(cat => ({
    name: cat.name,
    gap: cat.manager - cat.self,
    self: cat.self,
    manager: cat.manager,
  })).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));

  const strengths = gapAnalysis.filter(g => g.gap >= 0).slice(0, 3);
  const improvements = gapAnalysis.filter(g => g.gap < 0).slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="総合確認" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* ユーザーサマリー */}
        <div className="card p-4 mb-6 animate-fadeIn">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold"
              style={{ backgroundColor: currentEmployee.avatarColor }}
            >
              {currentEmployee.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-800">{currentEmployee.name}</h2>
              <p className="text-sm text-gray-500">{currentEmployee.position}</p>
            </div>
            <RankBadge level={rank.level} subLevel={rank.subLevel} color={rank.color} size="md" />
          </div>

          {/* スコアサマリー */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-xs text-gray-500">自己評価</p>
              <p className="text-xl font-bold text-[#4ecdc4]">{selfAvg.toFixed(1)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">管理者評価</p>
              <p className="text-xl font-bold text-[#3d5a80]">{managerAvg.toFixed(1)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">総合</p>
              <p className="text-xl font-bold text-gray-800">{overallAvg.toFixed(1)}</p>
            </div>
          </div>
        </div>

        {/* 表示切替タブ */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setViewMode('compare')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              viewMode === 'compare'
                ? 'bg-[#3d5a80] text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            評価比較
          </button>
          <button
            onClick={() => setViewMode('self')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              viewMode === 'self'
                ? 'bg-[#3d5a80] text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            ギャップ分析
          </button>
        </div>

        {viewMode === 'compare' ? (
          <>
            {/* レーダーチャート */}
            <div className="card p-4 mb-6 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">スキルマップ</h3>
              <RadarChart data={categoryData} height={350} />
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#4ecdc4]" />
                  <span className="text-sm text-gray-600">自己評価</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#3d5a80]" />
                  <span className="text-sm text-gray-600">管理者評価</span>
                </div>
              </div>
            </div>

            {/* カテゴリ別スコア一覧 */}
            <div className="card p-4 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">カテゴリ別スコア</h3>
              <div className="space-y-3">
                {categoryData.map((cat, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-800 text-sm">{cat.name}</span>
                      <span className="text-xs text-gray-500">
                        差: {(cat.manager - cat.self).toFixed(1)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 w-12">自己</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#4ecdc4] rounded-full"
                            style={{ width: `${(cat.self / 5) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#4ecdc4] w-8">{cat.self.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 w-12">管理者</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3d5a80] rounded-full"
                            style={{ width: `${(cat.manager / 5) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#3d5a80] w-8">{cat.manager.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* ギャップ分析 */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* 強み */}
              <div className="card p-4 animate-fadeIn">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  強み（管理者評価が高い）
                </h3>
                <div className="space-y-3">
                  {strengths.map((item, index) => (
                    <div key={index} className="p-3 bg-green-50 rounded-lg border border-green-100">
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-green-600 mt-1">
                        +{item.gap.toFixed(1)} ポイント
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        自己: {item.self.toFixed(1)} / 管理者: {item.manager.toFixed(1)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 改善点 */}
              <div className="card p-4 animate-fadeIn">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </span>
                  改善点（自己評価との差）
                </h3>
                <div className="space-y-3">
                  {improvements.length > 0 ? (
                    improvements.map((item, index) => (
                      <div key={index} className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-orange-600 mt-1">
                          {item.gap.toFixed(1)} ポイント
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          自己: {item.self.toFixed(1)} / 管理者: {item.manager.toFixed(1)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">改善が必要な項目はありません</p>
                  )}
                </div>
              </div>
            </div>

            {/* ランク基準 */}
            <div className="mt-4 animate-fadeIn">
              <RankLegend />
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
