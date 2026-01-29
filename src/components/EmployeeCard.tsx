'use client';

import { Employee, SkillEvaluation } from '@/types';
import { calculateAverageScore, calculateRank } from '@/data/mockData';
import RankBadge from './RankBadge';

interface EmployeeCardProps {
  employee: Employee;
  evaluation?: SkillEvaluation;
  onClick?: () => void;
  selected?: boolean;
}

export default function EmployeeCard({ employee, evaluation, onClick, selected }: EmployeeCardProps) {
  const selfAvg = evaluation ? calculateAverageScore(evaluation, 'self') : 0;
  const managerAvg = evaluation ? calculateAverageScore(evaluation, 'manager') : 0;
  const overallAvg = (selfAvg + managerAvg) / 2;
  const rank = calculateRank(overallAvg);

  return (
    <div
      onClick={onClick}
      className={`
        card p-4 cursor-pointer transition-all duration-200
        ${selected ? 'ring-2 ring-[#4ecdc4] bg-[#4ecdc4]/5' : 'hover:shadow-md hover:border-[#4ecdc4]/50'}
      `}
    >
      <div className="flex items-center gap-4">
        {/* アバター */}
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
          style={{ backgroundColor: employee.avatarColor }}
        >
          {employee.name.charAt(0)}
        </div>

        {/* 情報 */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800 truncate">{employee.name}</h3>
          <p className="text-sm text-gray-500">{employee.position}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs px-2 py-0.5 bg-[#3d5a80]/10 text-[#3d5a80] rounded-full">
              {employee.role}
            </span>
            <span className="text-xs text-gray-400">
              {employee.age}歳
            </span>
          </div>
        </div>

        {/* ランク */}
        {evaluation && (
          <RankBadge
            level={rank.level}
            subLevel={rank.subLevel}
            color={rank.color}
            size="sm"
          />
        )}
      </div>

      {/* スコアバー */}
      {evaluation && (
        <div className="mt-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>自己評価</span>
            <span className="font-bold text-[#4ecdc4]">{selfAvg.toFixed(1)}</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4ecdc4] rounded-full"
              style={{ width: `${(selfAvg / 5) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500 mt-2 mb-1">
            <span>管理者評価</span>
            <span className="font-bold text-[#3d5a80]">{managerAvg.toFixed(1)}</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3d5a80] rounded-full"
              style={{ width: `${(managerAvg / 5) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
