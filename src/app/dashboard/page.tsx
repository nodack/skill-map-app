'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import RankBadge from '@/components/RankBadge';
import { calculateAverageScore, calculateRank, calculateCategoryAverages } from '@/data/mockData';
import dynamic from 'next/dynamic';

// SSR無効化でRadarChartを読み込み
const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, allEmployees, evaluations } = useApp();

  // 未ログインならログイン画面へ
  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return null;
  }

  // 現在のユーザーの情報を取得
  const currentEmployee = allEmployees.find(e => e.id === currentUser.employeeId);
  const currentEvaluation = evaluations.find(e => e.employeeId === currentUser.employeeId);

  if (!currentEmployee || !currentEvaluation) {
    return null;
  }

  const selfAvg = calculateAverageScore(currentEvaluation, 'self');
  const managerAvg = calculateAverageScore(currentEvaluation, 'manager');
  const overallAvg = (selfAvg + managerAvg) / 2;
  const rank = calculateRank(overallAvg);
  const categoryData = calculateCategoryAverages(currentEvaluation);

  const menuItems = [
    {
      href: '/overview',
      title: '総合確認',
      description: 'レーダーチャートで自己評価と管理者評価を比較',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'bg-[#3d5a80]',
    },
    {
      href: '/individual',
      title: '個別確認',
      description: '各スキルカテゴリの詳細を確認',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      color: 'bg-[#4ecdc4]',
    },
    {
      href: '/input',
      title: '入力・修正',
      description: '自己評価スコアを入力・更新',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      color: 'bg-[#6b8f71]',
    },
    {
      href: '/history',
      title: '評価履歴',
      description: '過去の評価を時系列で確認',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-[#e07a5f]',
    },
    {
      href: '/goals',
      title: '目標設定',
      description: 'スキル向上目標を設定・管理',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-[#9b5de5]',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="スキルマップTOP" />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* ユーザー情報カード */}
        <div className="card p-6 mb-6 animate-fadeIn">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
              style={{ backgroundColor: currentEmployee.avatarColor }}
            >
              {currentEmployee.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800">{currentEmployee.name}</h2>
              <p className="text-gray-500">{currentEmployee.position}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 bg-[#3d5a80]/10 text-[#3d5a80] rounded-full">
                  {currentEmployee.role}
                </span>
                <span className="text-xs text-gray-400">入社{currentEmployee.joinYear}年</span>
              </div>
            </div>
            <RankBadge level={rank.level} subLevel={rank.subLevel} color={rank.color} size="lg" />
          </div>

          {/* スコアサマリー */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-sm text-gray-500">自己評価</p>
              <p className="text-2xl font-bold text-[#4ecdc4]">{selfAvg.toFixed(1)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">管理者評価</p>
              <p className="text-2xl font-bold text-[#3d5a80]">{managerAvg.toFixed(1)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">総合</p>
              <p className="text-2xl font-bold text-gray-800">{overallAvg.toFixed(1)}</p>
            </div>
          </div>
        </div>

        {/* ミニレーダーチャート */}
        <div className="card p-4 mb-6 animate-fadeIn">
          <h3 className="font-bold text-gray-800 mb-2">スキルサマリー</h3>
          <RadarChart data={categoryData} height={280} showLegend={false} />
        </div>

        {/* メニューボタン */}
        <div className="grid gap-4 md:grid-cols-3">
          {menuItems.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="card p-5 hover:shadow-lg transition-all duration-200 hover:-translate-y-1 animate-slideIn"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className={`${item.color} text-white p-3 rounded-xl`}>
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{item.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* 管理者メニュー（管理者のみ表示） */}
        {currentUser.isAdmin && (
          <div className="mt-6">
            <h3 className="font-bold text-gray-800 mb-3">管理者メニュー</h3>
            <div className="card p-4 space-y-1">
              <Link
                href="/admin/employees"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="bg-[#3d5a80] text-white p-2 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-800">従業員一覧・評価管理</p>
                  <p className="text-xs text-gray-500">全従業員のスキル状況を確認・評価</p>
                </div>
                <svg className="w-5 h-5 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/admin/export"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="bg-[#4ecdc4] text-white p-2 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-800">データエクスポート</p>
                  <p className="text-xs text-gray-500">Excel/CSV形式でデータをダウンロード</p>
                </div>
                <svg className="w-5 h-5 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/admin/report"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="bg-[#6b8f71] text-white p-2 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-800">レポート</p>
                  <p className="text-xs text-gray-500">部署別・全体のサマリーレポート</p>
                </div>
                <svg className="w-5 h-5 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/admin/compare"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="bg-[#e07a5f] text-white p-2 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-800">従業員比較</p>
                  <p className="text-xs text-gray-500">複数従業員のスキルを比較</p>
                </div>
                <svg className="w-5 h-5 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
