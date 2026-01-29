'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { exportToExcel, exportToCSV, exportPersonalReport } from '@/utils/export';

export default function ExportPage() {
  const router = useRouter();
  const { currentUser, allEmployees, evaluations } = useApp();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('all');
  const [exportFormat, setExportFormat] = useState<'excel' | 'csv'>('excel');
  const [isExporting, setIsExporting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    } else if (!currentUser.isAdmin) {
      router.push('/dashboard');
    }
  }, [currentUser, router]);

  if (!currentUser || !currentUser.isAdmin) return null;

  const handleExport = async () => {
    setIsExporting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (selectedEmployeeId === 'all') {
        if (exportFormat === 'excel') {
          exportToExcel(allEmployees, evaluations);
        } else {
          exportToCSV(allEmployees, evaluations);
        }
      } else {
        const employee = allEmployees.find(e => e.id === selectedEmployeeId);
        const evaluation = evaluations.find(e => e.employeeId === selectedEmployeeId);

        if (employee && evaluation) {
          exportPersonalReport(employee, evaluation);
        }
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Export error:', error);
      alert('エクスポートに失敗しました');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-6">
      <Header title="データエクスポート" showBack />

      <main className="max-w-2xl mx-auto p-4 md:p-6">
        {/* 説明 */}
        <div className="card p-4 mb-6 bg-[#3d5a80]/10 border-[#3d5a80]/30 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#3d5a80] rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-gray-800">データエクスポート</h3>
              <p className="text-sm text-gray-600 mt-1">
                スキル評価データをExcelまたはCSV形式でダウンロードできます。
              </p>
            </div>
          </div>
        </div>

        {/* エクスポート設定 */}
        <div className="card p-6 animate-fadeIn">
          <h2 className="text-lg font-bold text-gray-800 mb-6">エクスポート設定</h2>

          {/* 対象選択 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              エクスポート対象
            </label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="input"
            >
              <option value="all">全従業員（一括）</option>
              <optgroup label="個別従業員">
                {allEmployees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}（{emp.position}）
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* フォーマット選択 */}
          {selectedEmployeeId === 'all' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ファイル形式
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setExportFormat('excel')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    exportFormat === 'excel'
                      ? 'border-[#3d5a80] bg-[#3d5a80]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      exportFormat === 'excel' ? 'bg-green-600' : 'bg-gray-400'
                    }`}>
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 2l5 5h-5V4zM8 17l2-4 2 4 2-4 2 4" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-800">Excel</p>
                      <p className="text-xs text-gray-500">.xlsx形式</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setExportFormat('csv')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    exportFormat === 'csv'
                      ? 'border-[#3d5a80] bg-[#3d5a80]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      exportFormat === 'csv' ? 'bg-blue-600' : 'bg-gray-400'
                    }`}>
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-800">CSV</p>
                      <p className="text-xs text-gray-500">.csv形式</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* エクスポート内容の説明 */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-800 mb-2">エクスポート内容</h4>
            {selectedEmployeeId === 'all' ? (
              <ul className="text-sm text-gray-600 space-y-1">
                <li>・サマリーシート（全従業員の評価一覧）</li>
                <li>・従業員別シート（各従業員の詳細評価）</li>
                <li>・カテゴリ別集計シート</li>
              </ul>
            ) : (
              <ul className="text-sm text-gray-600 space-y-1">
                <li>・基本情報シート</li>
                <li>・詳細評価シート（全項目）</li>
                <li>・カテゴリ別サマリーシート</li>
              </ul>
            )}
          </div>

          {/* エクスポートボタン */}
          <button
            onClick={handleExport}
            disabled={isExporting}
            className={`
              w-full py-4 rounded-lg font-bold text-white transition-all flex items-center justify-center gap-2
              ${isExporting ? 'bg-gray-400' : 'bg-[#3d5a80] hover:bg-[#2c4560]'}
            `}
          >
            {isExporting ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                エクスポート中...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                ダウンロード
              </>
            )}
          </button>
        </div>

        {/* 成功メッセージ */}
        {showSuccess && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fadeIn z-50">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              エクスポートが完了しました
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
