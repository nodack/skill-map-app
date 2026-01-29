'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import RankBadge from '@/components/RankBadge';
import { calculateAverageScore, calculateRank, calculateCategoryAverages, skillCategories } from '@/data/mockData';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

export default function ComparePage() {
  const router = useRouter();
  const { currentUser, allEmployees, evaluations } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showChart, setShowChart] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    } else if (!currentUser.isAdmin) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  if (!currentUser || !currentUser.isAdmin) return null;

  const toggleEmployee = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const selectedEmployees = selectedIds
    .map(id => ({
      employee: allEmployees.find(e => e.id === id)!,
      evaluation: evaluations.find(e => e.employeeId === id)!,
    }))
    .filter(item => item.employee && item.evaluation);

  // 比較用のレーダーチャートデータを生成
  const getCompareChartData = () => {
    return skillCategories.map(category => {
      const data: Record<string, string | number> = { name: category.name };

      selectedEmployees.forEach(({ employee, evaluation }) => {
        const evalCategory = evaluation.categories.find(c => c.id === category.id);
        if (evalCategory) {
          const avg = evalCategory.subItems.reduce((sum, item) =>
            sum + (item.selfScore + item.managerScore) / 2, 0
          ) / evalCategory.subItems.length;
          data[employee.name] = avg;
        }
      });

      return data;
    });
  };

  const colors = ['#3d5a80', '#4ecdc4', '#e07a5f', '#6b8f71'];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="従業員比較" showBack />

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* 説明 */}
        <div className="card p-4 mb-6 bg-[#e07a5f]/10 border-[#e07a5f]/30 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#e07a5f] rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">従業員比較</h3>
              <p className="text-sm text-gray-600 mt-1">
                最大4名まで選択して、スキルレベルを比較できます。
              </p>
            </div>
          </div>
        </div>

        {/* 選択状況 */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            {selectedIds.length}/4名 選択中
          </p>
          {selectedIds.length >= 2 && (
            <button
              onClick={() => setShowChart(!showChart)}
              className="px-4 py-2 bg-[#3d5a80] text-white rounded-lg font-medium hover:bg-[#2c4560] transition-colors"
            >
              {showChart ? '選択に戻る' : '比較を表示'}
            </button>
          )}
        </div>

        {!showChart ? (
          <>
            {/* 従業員選択 */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {allEmployees.map((employee, index) => {
                const evaluation = evaluations.find(e => e.employeeId === employee.id);
                if (!evaluation) return null;

                const selfAvg = calculateAverageScore(evaluation, 'self');
                const managerAvg = calculateAverageScore(evaluation, 'manager');
                const overallAvg = (selfAvg + managerAvg) / 2;
                const rank = calculateRank(overallAvg);
                const isSelected = selectedIds.includes(employee.id);
                const selectedIndex = selectedIds.indexOf(employee.id);

                return (
                  <button
                    key={employee.id}
                    onClick={() => toggleEmployee(employee.id)}
                    className={`card p-4 text-left transition-all animate-fadeIn ${
                      isSelected ? 'ring-2 ring-offset-2' : 'hover:shadow-md'
                    }`}
                    style={{
                      animationDelay: `${index * 30}ms`,
                      ...(isSelected && { borderColor: colors[selectedIndex], ringColor: colors[selectedIndex] }),
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold relative"
                        style={{ backgroundColor: employee.avatarColor }}
                      >
                        {employee.name.charAt(0)}
                        {isSelected && (
                          <div
                            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: colors[selectedIndex] }}
                          >
                            {selectedIndex + 1}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.position}</p>
                      </div>
                      <div className="text-right">
                        <RankBadge level={rank.level} subLevel={rank.subLevel} color={rank.color} size="sm" />
                        <p className="text-sm font-bold text-gray-800 mt-1">{overallAvg.toFixed(1)}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* 比較結果 */}
            <button
              onClick={() => setShowChart(false)}
              className="flex items-center gap-2 text-[#3d5a80] mb-4 hover:underline"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              選択に戻る
            </button>

            {/* 選択された従業員 */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 mb-6">
              {selectedEmployees.map(({ employee, evaluation }, index) => {
                const selfAvg = calculateAverageScore(evaluation, 'self');
                const managerAvg = calculateAverageScore(evaluation, 'manager');
                const overallAvg = (selfAvg + managerAvg) / 2;
                const rank = calculateRank(overallAvg);

                return (
                  <div
                    key={employee.id}
                    className="card p-4 animate-fadeIn"
                    style={{ borderLeftWidth: 4, borderLeftColor: colors[index] }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                        style={{ backgroundColor: employee.avatarColor }}
                      >
                        {employee.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.position}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold" style={{ color: colors[index] }}>
                        {overallAvg.toFixed(1)}
                      </span>
                      <RankBadge level={rank.level} subLevel={rank.subLevel} color={rank.color} size="sm" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 比較レーダーチャート */}
            <div className="card p-4 mb-6 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">スキル比較チャート</h3>
              <div className="h-[400px]">
                <CompareRadarChart
                  data={getCompareChartData()}
                  employees={selectedEmployees.map(e => e.employee.name)}
                  colors={colors}
                />
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {selectedEmployees.map(({ employee }, index) => (
                  <div key={employee.id} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: colors[index] }} />
                    <span className="text-sm text-gray-600">{employee.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* カテゴリ別詳細比較 */}
            <div className="card p-4 animate-fadeIn">
              <h3 className="font-bold text-gray-800 mb-4">カテゴリ別詳細</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-2 font-medium text-gray-600">カテゴリ</th>
                      {selectedEmployees.map(({ employee }, index) => (
                        <th
                          key={employee.id}
                          className="text-center py-3 px-2 font-medium"
                          style={{ color: colors[index] }}
                        >
                          {employee.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {skillCategories.map(category => (
                      <tr key={category.id} className="border-b border-gray-100">
                        <td className="py-3 px-2 font-medium text-gray-800">{category.name}</td>
                        {selectedEmployees.map(({ employee, evaluation }, index) => {
                          const evalCategory = evaluation.categories.find(c => c.id === category.id);
                          if (!evalCategory) return <td key={employee.id} className="text-center">-</td>;

                          const avg = evalCategory.subItems.reduce((sum, item) =>
                            sum + (item.selfScore + item.managerScore) / 2, 0
                          ) / evalCategory.subItems.length;

                          // 最高スコアを見つける
                          const allScores = selectedEmployees.map(({ evaluation: e }) => {
                            const cat = e.categories.find(c => c.id === category.id);
                            if (!cat) return 0;
                            return cat.subItems.reduce((sum, item) =>
                              sum + (item.selfScore + item.managerScore) / 2, 0
                            ) / cat.subItems.length;
                          });
                          const maxScore = Math.max(...allScores);
                          const isMax = avg === maxScore;

                          return (
                            <td key={employee.id} className="text-center py-3 px-2">
                              <span className={`font-bold ${isMax ? 'text-green-600' : 'text-gray-800'}`}>
                                {avg.toFixed(1)}
                                {isMax && <span className="ml-1 text-xs">★</span>}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

// 比較用レーダーチャートコンポーネント
function CompareRadarChart({
  data,
  employees,
  colors,
}: {
  data: Record<string, string | number>[];
  employees: string[];
  colors: string[];
}) {
  const {
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    Legend,
    ResponsiveContainer,
    Tooltip,
  } = require('recharts');

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data}>
        <PolarGrid stroke="#e5e7eb" />
        <PolarAngleAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: '#6b7280' }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 5]}
          tick={{ fontSize: 10, fill: '#9ca3af' }}
        />
        {employees.map((name, index) => (
          <Radar
            key={name}
            name={name}
            dataKey={name}
            stroke={colors[index]}
            fill={colors[index]}
            fillOpacity={0.1}
            strokeWidth={2}
          />
        ))}
        <Tooltip />
      </RadarChart>
    </ResponsiveContainer>
  );
}
