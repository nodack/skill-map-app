'use client';

interface ScoreInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  label?: string;
}

const scoreLabels = ['未経験', '初心者', '一人前', '熟練', '指導可', 'エキスパート'];

export default function ScoreInput({ value, onChange, disabled = false, label }: ScoreInputProps) {
  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="flex items-center gap-1">
        {[0, 1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            disabled={disabled}
            onClick={() => onChange(score)}
            className={`
              w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold
              transition-all duration-200
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:scale-110'}
              ${
                value === score
                  ? 'bg-[#4ecdc4] text-white shadow-lg'
                  : value > score
                  ? 'bg-[#4ecdc4]/30 text-[#3d5a80]'
                  : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
              }
            `}
            aria-label={`スコア ${score}`}
          >
            {score}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {scoreLabels[value]}
      </p>
    </div>
  );
}

// シンプルなバー表示版
export function ScoreBar({
  selfScore,
  managerScore,
  showLabels = true
}: {
  selfScore: number;
  managerScore: number;
  showLabels?: boolean;
}) {
  return (
    <div className="space-y-2">
      {/* 自己評価 */}
      <div className="flex items-center gap-2">
        {showLabels && <span className="text-xs text-gray-500 w-16">自己評価</span>}
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#4ecdc4] rounded-full transition-all duration-300"
            style={{ width: `${(selfScore / 5) * 100}%` }}
          />
        </div>
        <span className="text-sm font-bold text-[#4ecdc4] w-8">{selfScore}</span>
      </div>
      {/* 管理者評価 */}
      <div className="flex items-center gap-2">
        {showLabels && <span className="text-xs text-gray-500 w-16">管理者</span>}
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#3d5a80] rounded-full transition-all duration-300"
            style={{ width: `${(managerScore / 5) * 100}%` }}
          />
        </div>
        <span className="text-sm font-bold text-[#3d5a80] w-8">{managerScore}</span>
      </div>
    </div>
  );
}
