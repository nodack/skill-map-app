'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, setCurrentUser, allEmployees } = useApp();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // すでにログイン済みならダッシュボードへ
  useEffect(() => {
    if (currentUser) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  const handleLogin = async () => {
    if (!selectedEmployeeId) return;

    setIsLoading(true);

    // 選択された従業員を取得
    const employee = allEmployees.find(e => e.id === selectedEmployeeId);
    if (employee) {
      const session = {
        employeeId: employee.id,
        isAdmin: employee.position.includes('職長') || employee.position.includes('顧問'),
        name: employee.name,
      };
      setCurrentUser(session);

      // 少し待ってからリダイレクト
      setTimeout(() => {
        router.push('/dashboard');
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3d5a80] to-[#2c4560] flex flex-col -mt-[72px] pt-[72px]">
      {/* ヘッダー部分 */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {/* ロゴ */}
        <div className="mb-8 animate-fadeIn">
          <div className="w-32 h-32 bg-white rounded-2xl flex items-center justify-center shadow-xl mb-4 mx-auto p-2">
            <Image
              src="/kawano-logo.jpg"
              alt="川野電気ロゴ"
              width={120}
              height={120}
              className="object-contain"
            />
          </div>
          <p className="text-[#4ecdc4] text-center mt-1">スキルマップシステム</p>
        </div>

        {/* ログインカード */}
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 animate-slideIn">
          <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">ログイン</h2>

          <div className="space-y-4">
            {/* 従業員選択 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                氏名を選択してください
              </label>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="input"
              >
                <option value="">-- 選択 --</option>
                {allEmployees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}（{employee.position}）
                  </option>
                ))}
              </select>
            </div>

            {/* ログインボタン */}
            <button
              onClick={handleLogin}
              disabled={!selectedEmployeeId || isLoading}
              className={`
                w-full py-3 rounded-lg font-bold text-white transition-all
                ${
                  selectedEmployeeId && !isLoading
                    ? 'bg-[#4ecdc4] hover:bg-[#3db8b0] shadow-lg hover:shadow-xl'
                    : 'bg-gray-300 cursor-not-allowed'
                }
              `}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  ログイン中...
                </span>
              ) : (
                'ログイン'
              )}
            </button>
          </div>

          {/* 注意書き */}
          <p className="text-xs text-gray-500 text-center mt-6">
            ※ プロトタイプ版のため、パスワード認証は省略しています
          </p>
        </div>

        {/* フッター */}
        <p className="text-white/60 text-sm mt-8">
          Powered by アドネス株式会社
        </p>
      </div>

      {/* 装飾 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#4ecdc4]/20 to-transparent pointer-events-none" />
    </div>
  );
}
