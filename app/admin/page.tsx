import { getAdminClient } from '@/lib/supabase-admin';
import StatsPanel from '@/components/admin/StatsPanel';
import { ImportLog } from '@/lib/types';

async function getStats() {
  const admin = getAdminClient();
  const [published, pending, templates, blog, logs] = await Promise.all([
    admin.from('unit_prices').select('id', { count: 'exact', head: true }).eq('is_visible', true),
    admin.from('unit_prices').select('id', { count: 'exact', head: true }).in('verified_status', ['raw', 'reviewed']),
    admin.from('templates').select('id', { count: 'exact', head: true }),
    admin.from('blog_posts').select('id', { count: 'exact', head: true }).eq('published', true),
    admin.from('import_logs').select('*').order('created_at', { ascending: false }).limit(10),
  ]);
  return {
    publishedCount: published.count ?? 0,
    pendingCount: pending.count ?? 0,
    templateCount: templates.count ?? 0,
    blogCount: blog.count ?? 0,
    logs: (logs.data ?? []) as ImportLog[],
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-blue-900">대시보드</h1>
      <StatsPanel
        publishedCount={stats.publishedCount}
        pendingCount={stats.pendingCount}
        templateCount={stats.templateCount}
        blogCount={stats.blogCount}
      />
      <div>
        <h2 className="font-semibold text-blue-900 mb-3">최근 가져오기 기록</h2>
        {stats.logs.length === 0 ? (
          <div className="bg-white rounded-lg border p-6 text-center text-gray-400">기록 없음</div>
        ) : (
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-blue-50 border-b">
                <tr>
                  <th className="px-4 py-2 text-left">파일명</th>
                  <th className="px-4 py-2 text-center">전체</th>
                  <th className="px-4 py-2 text-center">가져옴</th>
                  <th className="px-4 py-2 text-right">날짜</th>
                </tr>
              </thead>
              <tbody>
                {stats.logs.map((log) => (
                  <tr key={log.id} className="border-b last:border-0">
                    <td className="px-4 py-2">{log.filename ?? '-'}</td>
                    <td className="px-4 py-2 text-center">{log.total_rows ?? '-'}</td>
                    <td className="px-4 py-2 text-center">{log.imported ?? '-'}</td>
                    <td className="px-4 py-2 text-right text-gray-400">
                      {new Date(log.created_at).toLocaleDateString('ko-KR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
