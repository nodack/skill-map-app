'use client';

import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showLogout?: boolean;
}

export default function Header({ title = 'スキルマップ', showBack = false, showLogout = true }: HeaderProps) {
  const { currentUser, logout } = useApp();
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#3d5a80] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-[72px]">
          {/* 左側: 戻るボタン or ロゴ */}
          <div className="flex items-center gap-3">
            {showBack ? (
              <button
                onClick={handleBack}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                aria-label="戻る"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                {/* 川野電気ロゴ */}
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1">
                  <Image
                    src="/kawano-logo.jpg"
                    alt="川野電気ロゴ"
                    width={44}
                    height={44}
                    className="object-contain"
                  />
                </div>
              </div>
            )}
            <h1 className="text-lg font-semibold">{title}</h1>
          </div>

          {/* 右側: ユーザー情報 & ログアウト */}
          {currentUser && showLogout && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <div className="w-8 h-8 bg-[#4ecdc4] rounded-full flex items-center justify-center font-bold">
                  {currentUser.name.charAt(0)}
                </div>
                <span>{currentUser.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                aria-label="ログアウト"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
