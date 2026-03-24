interface StatCardProps {
  label: string;
  value: number | string;
  color?: string;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg border p-5">
      <div className="text-2xl font-bold text-blue-900">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

interface StatsPanelProps {
  publishedCount: number;
  pendingCount: number;
  templateCount: number;
  blogCount: number;
}

export default function StatsPanel({
  publishedCount,
  pendingCount,
  templateCount,
  blogCount,
}: StatsPanelProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard label="게시된 단가" value={publishedCount} />
      <StatCard label="검토 대기" value={pendingCount} />
      <StatCard label="서식 자료" value={templateCount} />
      <StatCard label="블로그 포스트" value={blogCount} />
    </div>
  );
}
