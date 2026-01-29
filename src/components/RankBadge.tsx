'use client';

interface RankBadgeProps {
  level: string;
  subLevel: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function RankBadge({ level, subLevel, color, size = 'md' }: RankBadgeProps) {
  const sizeClasses = {
    sm: 'w-12 h-12 text-lg',
    md: 'w-16 h-16 text-2xl',
    lg: 'w-24 h-24 text-4xl',
  };

  const subLevelClasses = {
    sm: 'text-xs -mt-1',
    md: 'text-sm -mt-1',
    lg: 'text-lg -mt-2',
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full flex flex-col items-center justify-center
        font-bold text-white shadow-lg
        transition-transform hover:scale-105
      `}
      style={{ backgroundColor: color }}
    >
      <span>{level}</span>
      <span className={subLevelClasses[size]}>{subLevel}</span>
    </div>
  );
}

// ランク一覧表示用
export function RankLegend() {
  const ranks = [
    { level: 'S', description: 'エキスパート', range: '4.0-5.0', color: '#FFD700' },
    { level: 'A', description: '熟練', range: '3.0-3.9', color: '#4CAF50' },
    { level: 'B', description: '一人前', range: '2.0-2.9', color: '#2196F3' },
    { level: 'C', description: '成長中', range: '1.0-1.9', color: '#FF9800' },
    { level: 'D', description: '初心者', range: '0-0.9', color: '#f44336' },
  ];

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
      <h3 className="font-bold text-gray-800 mb-3">ランク基準</h3>
      <div className="space-y-2">
        {ranks.map((rank) => (
          <div key={rank.level} className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: rank.color }}
            >
              {rank.level}
            </div>
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-800">{rank.description}</span>
              <span className="text-xs text-gray-500 ml-2">({rank.range})</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
