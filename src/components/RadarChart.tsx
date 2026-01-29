'use client';

import {
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface RadarChartProps {
  data: {
    name: string;
    self: number;
    manager: number;
  }[];
  showLegend?: boolean;
  height?: number;
  simplified?: boolean; // 簡易表示モード（6カテゴリにグループ化）
}

// 15カテゴリを6つのグループに分類
const categoryGroups: Record<string, string[]> = {
  '電気工事': ['電気工事基礎', '配線工事', '配管工事', '機器取付'],
  '専門技術': ['制御盤', '高圧工事', '計装工事'],
  '設備': ['通信設備', '防災設備', '空調設備電気'],
  '安全': ['安全管理'],
  '管理': ['品質管理', '工程管理', '原価管理'],
  'コミュニケーション': ['コミュニケーション'],
};

export default function RadarChart({
  data,
  showLegend = true,
  height = 400,
  simplified = true
}: RadarChartProps) {

  // 簡易表示モードの場合、6カテゴリにグループ化
  const displayData = simplified ? Object.entries(categoryGroups).map(([groupName, categories]) => {
    const matchingItems = data.filter(item => categories.includes(item.name));
    if (matchingItems.length === 0) {
      return { name: groupName, self: 0, manager: 0 };
    }
    const avgSelf = matchingItems.reduce((sum, item) => sum + item.self, 0) / matchingItems.length;
    const avgManager = matchingItems.reduce((sum, item) => sum + item.manager, 0) / matchingItems.length;
    return {
      name: groupName,
      self: avgSelf,
      manager: avgManager,
    };
  }) : data;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadarChart data={displayData} margin={{ top: 20, right: 40, bottom: 20, left: 40 }}>
        <PolarGrid stroke="#e2e8f0" strokeWidth={1.5} />
        <PolarAngleAxis
          dataKey="name"
          tick={{ fill: '#374151', fontSize: 13, fontWeight: 600 }}
          tickLine={false}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 5]}
          tick={{ fill: '#6b7280', fontSize: 12 }}
          tickCount={6}
          axisLine={false}
        />
        <Radar
          name="自己評価"
          dataKey="self"
          stroke="#4ecdc4"
          fill="#4ecdc4"
          fillOpacity={0.35}
          strokeWidth={3}
        />
        <Radar
          name="管理者評価"
          dataKey="manager"
          stroke="#3d5a80"
          fill="#3d5a80"
          fillOpacity={0.35}
          strokeWidth={3}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const item = payload[0]?.payload;
              return (
                <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-xl">
                  <p className="font-bold text-gray-800 text-lg mb-3">{item?.name}</p>
                  <div className="space-y-2">
                    <p className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#4ecdc4]"></span>
                      <span className="text-gray-600">自己評価:</span>
                      <span className="font-bold text-[#4ecdc4] text-lg">{item?.self?.toFixed(1)}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#3d5a80]"></span>
                      <span className="text-gray-600">管理者評価:</span>
                      <span className="font-bold text-[#3d5a80] text-lg">{item?.manager?.toFixed(1)}</span>
                    </p>
                  </div>
                </div>
              );
            }
            return null;
          }}
        />
        {showLegend && (
          <Legend
            wrapperStyle={{ paddingTop: 24 }}
            formatter={(value) => (
              <span className="text-base font-medium text-gray-700">{value}</span>
            )}
          />
        )}
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
}
