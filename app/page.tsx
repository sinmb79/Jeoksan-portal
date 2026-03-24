import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { WorkCategory, UnitPrice } from '@/lib/types';
import { formatKRW } from '@/lib/utils';
import SearchBar from '@/components/home/SearchBar';

async function getCategories(): Promise<WorkCategory[]> {
  const { data } = await supabase
    .from('work_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data ?? [];
}

async function getRecentPrices(): Promise<UnitPrice[]> {
  const { data } = await supabase
    .from('unit_prices')
    .select('*, work_categories(name_ko)')
    .eq('is_visible', true)
    .order('updated_at', { ascending: false })
    .limit(10);
  return data ?? [];
}

export default async function HomePage() {
  const [categories, recentPrices] = await Promise.all([getCategories(), getRecentPrices()]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      {/* Hero */}
      <section className="text-center py-10">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">건설 공사비 단가 참고 포털</h1>
        <p className="text-gray-500 mb-6 text-sm">표준품셈 기반 단가 데이터 · 무료 참고 서비스</p>
        <SearchBar />
      </section>

      {/* Category Grid */}
      <section>
        <h2 className="text-lg font-semibold text-blue-900 mb-4">공종별 단가 조회</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/prices?category_id=${cat.id}`}
              className="bg-white rounded-lg border p-4 text-center hover:border-blue-600 hover:shadow-sm transition-all"
            >
              <div className="font-medium text-blue-900 text-sm">{cat.name_ko}</div>
              <div className="text-xs text-gray-400 mt-1">{cat.code}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Prices */}
      {recentPrices.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-blue-900">최근 업데이트 단가</h2>
            <Link href="/prices" className="text-sm text-blue-600 hover:underline">전체 보기 →</Link>
          </div>
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-blue-50 border-b">
                <tr>
                  <th className="px-4 py-2 text-left text-gray-600">품목명</th>
                  <th className="px-4 py-2 text-left text-gray-600 hidden md:table-cell">공종</th>
                  <th className="px-4 py-2 text-center text-gray-600">단위</th>
                  <th className="px-4 py-2 text-right text-gray-600">합계단가</th>
                </tr>
              </thead>
              <tbody>
                {recentPrices.map((p, idx) => (
                  <tr key={p.id} className={`${idx % 2 === 0 ? '' : 'bg-gray-50'} hover:bg-blue-50`}>
                    <td className="px-4 py-2 font-medium">{p.item_name}</td>
                    <td className="px-4 py-2 text-gray-500 text-xs hidden md:table-cell">
                      {(p.work_categories as WorkCategory | undefined)?.name_ko}
                    </td>
                    <td className="px-4 py-2 text-center text-gray-500">{p.unit}</td>
                    <td className="px-4 py-2 text-right text-blue-900 font-semibold">
                      {formatKRW(p.total_cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
