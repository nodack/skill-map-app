'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import { employees, initialEvaluations, calculateAverageScore, calculateRank, calculateCategoryAverages } from '@/data/mockData';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

// マスコットキャラクターのSVGコンポーネント
function MascotCharacter({ color, initial }: { color: string; initial: string }) {
  return (
    <svg viewBox="0 0 200 280" className="w-full h-full">
      {/* 体（作業服） */}
      <ellipse cx="100" cy="220" rx="60" ry="50" fill={color} />

      {/* 頭 */}
      <circle cx="100" cy="80" r="60" fill="#FFE4C4" />

      {/* ヘルメット */}
      <ellipse cx="100" cy="50" rx="55" ry="40" fill={color} />
      <rect x="45" y="45" width="110" height="15" fill={color} />

      {/* 顔 */}
      {/* 目 */}
      <ellipse cx="75" cy="85" rx="10" ry="12" fill="white" />
      <ellipse cx="125" cy="85" rx="10" ry="12" fill="white" />
      <circle cx="77" cy="87" r="5" fill="#333" />
      <circle cx="127" cy="87" r="5" fill="#333" />
      <circle cx="79" cy="85" r="2" fill="white" />
      <circle cx="129" cy="85" r="2" fill="white" />

      {/* 眉毛 */}
      <path d="M60 70 Q75 65 90 72" stroke="#8B4513" strokeWidth="3" fill="none" />
      <path d="M110 72 Q125 65 140 70" stroke="#8B4513" strokeWidth="3" fill="none" />

      {/* 口（笑顔） */}
      <path d="M75 110 Q100 130 125 110" stroke="#333" strokeWidth="3" fill="none" />

      {/* 頬 */}
      <ellipse cx="55" cy="100" rx="10" ry="6" fill="#FFB6C1" opacity="0.5" />
      <ellipse cx="145" cy="100" rx="10" ry="6" fill="#FFB6C1" opacity="0.5" />

      {/* 腕 */}
      <ellipse cx="40" cy="200" rx="20" ry="35" fill={color} />
      <ellipse cx="160" cy="200" rx="20" ry="35" fill={color} />

      {/* 手 */}
      <circle cx="40" cy="235" r="15" fill="#FFE4C4" />
      <circle cx="160" cy="235" r="15" fill="#FFE4C4" />

      {/* 作業服のディテール */}
      <rect x="85" y="175" width="30" height="35" rx="3" fill="white" opacity="0.3" />

      {/* 名前バッジ */}
      <rect x="70" y="190" width="60" height="25" rx="3" fill="white" />
      <text x="100" y="208" textAnchor="middle" fontSize="16" fontWeight="bold" fill={color}>
        {initial}
      </text>
    </svg>
  );
}

// 性格・特徴のデータ
const personalityData: Record<string, { personality: string; specialty: string; message: string }> = {
  'E001': { personality: '頼れるリーダー', specialty: '現場統括・技術指導', message: '安全第一で確実な仕事を心がけています' },
  'E002': { personality: '経験豊富な大ベテラン', specialty: '高度な技術判断', message: '50年の経験を若い世代に伝えていきます' },
  'E003': { personality: '行動力抜群', specialty: '効率的な作業段取り', message: 'スピードと品質の両立を目指します' },
  'E004': { personality: '丁寧で確実', specialty: '配線工事・機器取付', message: '一つ一つ丁寧に仕上げます' },
  'E005': { personality: '勉強熱心', specialty: '新技術への対応', message: '常に新しいことを学んでいます' },
  'E006': { personality: '元気いっぱい', specialty: '力仕事・高所作業', message: '体力には自信があります！' },
  'E007': { personality: '職人気質', specialty: '制御盤・高圧工事', message: '技術を磨き続けます' },
  'E008': { personality: 'フレッシュ', specialty: '基本作業全般', message: '先輩方から多くを学んでいます' },
  'E009': { personality: '穏やかで堅実', specialty: '安全管理・品質管理', message: '無事故・無災害で頑張ります' },
  'E010': { personality: '若さと元気', specialty: '見習い中', message: '一人前を目指して頑張ります！' },
  'E011': { personality: 'やる気満々', specialty: '見習い中', message: '早く仕事を覚えたいです！' },
};

export default function PublicProfilePage() {
  const params = useParams();
  const employeeId = params.id as string;

  const employee = employees.find(e => e.id === employeeId);
  const evaluation = initialEvaluations.find(e => e.employeeId === employeeId);

  if (!employee || !evaluation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">社員が見つかりません</h1>
          <a href="/" className="text-[#3d5a80] hover:underline">トップに戻る</a>
        </div>
      </div>
    );
  }

  const selfAvg = calculateAverageScore(evaluation, 'self');
  const managerAvg = calculateAverageScore(evaluation, 'manager');
  const overallAvg = (selfAvg + managerAvg) / 2;
  const rank = calculateRank(overallAvg);
  const categoryData = calculateCategoryAverages(evaluation);

  const personality = personalityData[employee.id] || {
    personality: '真面目で誠実',
    specialty: '電気工事全般',
    message: '精一杯頑張ります',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] to-[#e2e8f0]">
      {/* ヘッダー */}
      <header className="bg-[#3d5a80] text-white py-4">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center p-1">
              <Image
                src="/kawano-logo.jpg"
                alt="川野電気ロゴ"
                width={48}
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-sm text-white/70">社員紹介</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8">
        {/* プロフィールカード */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-[#3d5a80] to-[#4ecdc4] p-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* マスコットキャラクター */}
              <div className="w-48 h-64 flex-shrink-0">
                <MascotCharacter color={employee.avatarColor} initial={employee.name.charAt(0)} />
              </div>

              {/* 基本情報 */}
              <div className="text-white text-center md:text-left">
                <h2 className="text-3xl font-bold mb-2">{employee.name}</h2>
                <p className="text-xl text-white/90 mb-4">{employee.position}</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                    {employee.role}
                  </span>
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                    入社{employee.joinYear}年
                  </span>
                  <span
                    className="px-3 py-1 rounded-full text-sm font-bold"
                    style={{ backgroundColor: rank.color }}
                  >
                    {rank.level}ランク
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 性格・特徴 */}
          <div className="p-6 md:p-8">
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-4 bg-[#3d5a80]/5 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">性格</p>
                <p className="text-xl font-bold text-[#3d5a80]">{personality.personality}</p>
              </div>
              <div className="text-center p-4 bg-[#4ecdc4]/10 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">得意分野</p>
                <p className="text-xl font-bold text-[#4ecdc4]">{personality.specialty}</p>
              </div>
              <div className="text-center p-4 bg-[#6b8f71]/10 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">総合スコア</p>
                <p className="text-3xl font-bold text-[#6b8f71]">{overallAvg.toFixed(1)}</p>
              </div>
            </div>

            {/* メッセージ */}
            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <p className="text-lg text-gray-700 text-center">
                「{personality.message}」
              </p>
            </div>

            {/* 資格 */}
            {employee.qualifications.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-800 mb-4">保有資格</h3>
                <div className="flex flex-wrap gap-2">
                  {employee.qualifications.map((qual, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-[#3d5a80]/10 text-[#3d5a80] rounded-lg font-medium"
                    >
                      {qual}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* スキルレーダーチャート */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">スキルマップ</h3>
              <div className="bg-white border border-gray-100 rounded-xl p-4">
                <RadarChart data={categoryData} height={350} simplified={true} />
              </div>
            </div>
          </div>
        </div>

        {/* フッター */}
        <div className="text-center text-gray-500 text-sm">
          <p>Powered by アドネス株式会社</p>
        </div>
      </main>
    </div>
  );
}
