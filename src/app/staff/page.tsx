'use client';

import Link from 'next/link';
import Image from 'next/image';
import { employees, initialEvaluations, calculateAverageScore, calculateRank } from '@/data/mockData';

// マスコットキャラクターのミニ版
function MiniMascot({ color, initial }: { color: string; initial: string }) {
  return (
    <svg viewBox="0 0 100 140" className="w-full h-full">
      {/* 体 */}
      <ellipse cx="50" cy="110" rx="30" ry="25" fill={color} />
      {/* 頭 */}
      <circle cx="50" cy="45" r="30" fill="#FFE4C4" />
      {/* ヘルメット */}
      <ellipse cx="50" cy="28" rx="28" ry="20" fill={color} />
      <rect x="22" y="25" width="56" height="8" fill={color} />
      {/* 目 */}
      <circle cx="40" cy="45" r="4" fill="#333" />
      <circle cx="60" cy="45" r="4" fill="#333" />
      <circle cx="41" cy="44" r="1.5" fill="white" />
      <circle cx="61" cy="44" r="1.5" fill="white" />
      {/* 笑顔 */}
      <path d="M40 58 Q50 65 60 58" stroke="#333" strokeWidth="2" fill="none" />
      {/* 頬 */}
      <ellipse cx="30" cy="52" rx="5" ry="3" fill="#FFB6C1" opacity="0.5" />
      <ellipse cx="70" cy="52" rx="5" ry="3" fill="#FFB6C1" opacity="0.5" />
      {/* 名前 */}
      <text x="50" y="115" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">
        {initial}
      </text>
    </svg>
  );
}

export default function StaffPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] to-[#e2e8f0] -mt-[72px]">
      {/* ヘッダー */}
      <header className="bg-[#3d5a80] text-white py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center p-1">
              <Image
                src="/kawano-logo.jpg"
                alt="川野電気ロゴ"
                width={56}
                height={56}
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-white/80">スタッフ紹介</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8">
        {/* イントロ */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            私たちが川野電気のスタッフです
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            経験豊富なベテランから若手まで、
            チームワークで高品質な電気工事をお届けします。
          </p>
        </div>

        {/* スタッフ一覧 */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {employees.map((employee, index) => {
            const evaluation = initialEvaluations.find(e => e.employeeId === employee.id);
            if (!evaluation) return null;

            const selfAvg = calculateAverageScore(evaluation, 'self');
            const managerAvg = calculateAverageScore(evaluation, 'manager');
            const overallAvg = (selfAvg + managerAvg) / 2;
            const rank = calculateRank(overallAvg);

            return (
              <Link
                key={employee.id}
                href={`/profile/${employee.id}`}
                className="group"
              >
                <div
                  className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* カラーバー */}
                  <div
                    className="h-2"
                    style={{ backgroundColor: employee.avatarColor }}
                  />

                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      {/* マスコット */}
                      <div className="w-20 h-28 flex-shrink-0">
                        <MiniMascot color={employee.avatarColor} initial={employee.name.charAt(0)} />
                      </div>

                      {/* 情報 */}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 group-hover:text-[#3d5a80] transition-colors">
                          {employee.name}
                        </h3>
                        <p className="text-gray-500 mb-2">{employee.position}</p>

                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-sm px-2 py-0.5 bg-[#3d5a80]/10 text-[#3d5a80] rounded-full">
                            {employee.role}
                          </span>
                          <span
                            className="text-sm px-2 py-0.5 rounded-full font-bold text-white"
                            style={{ backgroundColor: rank.color }}
                          >
                            {rank.level}
                          </span>
                        </div>

                        {/* スコアバー */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 w-12">スキル</span>
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${(overallAvg / 5) * 100}%`,
                                  backgroundColor: employee.avatarColor,
                                }}
                              />
                            </div>
                            <span className="text-sm font-bold text-gray-700 w-8">
                              {overallAvg.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 詳細を見るボタン */}
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        入社{employee.joinYear}年
                      </span>
                      <span className="text-[#4ecdc4] font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                        詳しく見る
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* フッター */}
        <div className="text-center mt-12 py-8 border-t border-gray-200">
          <p className="text-gray-500 text-sm">
            © 川野電気株式会社 | Powered by アドネス株式会社
          </p>
        </div>
      </main>
    </div>
  );
}
