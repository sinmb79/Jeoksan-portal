'use client';

import { UnitPrice } from '@/lib/types';
import { formatNumber } from '@/lib/utils';
import DisclaimerBadge from './DisclaimerBadge';
import { Button } from '@/components/ui/button';

type SortKey = 'name' | 'total_asc' | 'total_desc' | 'updated';

interface PriceTableProps {
  prices: UnitPrice[];
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  limit?: number;
}

export default function PriceTable({
  prices,
  sort,
  onSortChange,
  total,
  page,
  onPageChange,
  limit = 50,
}: PriceTableProps) {
  const totalPages = Math.ceil(total / limit);

  const handleExportCSV = () => {
    const header = ['품목코드', '품목명', '단위', '노무비', '재료비', '경비', '합계', '출처', '기준년도'];
    const rows = prices.map((p) => [
      p.item_code,
      p.item_name,
      p.unit,
      p.labor_cost,
      p.material_cost,
      p.expense_cost,
      p.total_cost,
      p.source_name,
      p.standard_year,
    ]);
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '단가표.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sort === col) return <span className="ml-1">▲</span>;
    const descCol = col === 'total_asc' ? 'total_desc' : col;
    if (sort === descCol) return <span className="ml-1">▼</span>;
    return <span className="ml-1 text-gray-300">↕</span>;
  };

  return (
    <div>
      <div className="flex justify-end mb-2">
        <Button variant="outline" size="sm" onClick={handleExportCSV}>
          CSV 내보내기
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-blue-900 text-white sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left whitespace-nowrap">품목코드</th>
              <th
                className="px-3 py-2 text-left whitespace-nowrap cursor-pointer hover:bg-blue-800"
                onClick={() => onSortChange('name')}
              >
                품목명 <SortIcon col="name" />
              </th>
              <th className="px-3 py-2 text-center whitespace-nowrap">단위</th>
              <th className="px-3 py-2 text-right whitespace-nowrap">노무비</th>
              <th className="px-3 py-2 text-right whitespace-nowrap">재료비</th>
              <th className="px-3 py-2 text-right whitespace-nowrap">경비</th>
              <th
                className="px-3 py-2 text-right whitespace-nowrap cursor-pointer hover:bg-blue-800"
                onClick={() => onSortChange(sort === 'total_asc' ? 'total_desc' : 'total_asc')}
              >
                합계 <SortIcon col="total_asc" />
              </th>
              <th className="px-3 py-2 text-center whitespace-nowrap">출처/년도</th>
            </tr>
          </thead>
          <tbody>
            {prices.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-gray-400">
                  데이터가 없습니다.
                </td>
              </tr>
            )}
            {prices.map((price, idx) => (
              <tr
                key={price.id}
                className={`${idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'} hover:bg-blue-100 transition-colors`}
              >
                <td className="px-3 py-2 text-gray-500 text-xs font-mono">{price.item_code}</td>
                <td className="px-3 py-2 font-medium">{price.item_name}</td>
                <td className="px-3 py-2 text-center text-gray-600">{price.unit}</td>
                <td className="px-3 py-2 text-right">{formatNumber(price.labor_cost)}</td>
                <td className="px-3 py-2 text-right">{formatNumber(price.material_cost)}</td>
                <td className="px-3 py-2 text-right">{formatNumber(price.expense_cost)}</td>
                <td className="px-3 py-2 text-right font-semibold text-blue-900">
                  {formatNumber(price.total_cost)}
                </td>
                <td className="px-3 py-2 text-center">
                  <DisclaimerBadge
                    sourceName={price.source_name}
                    standardYear={price.standard_year}
                    disclaimer={price.disclaimer}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-sm text-gray-500">
            총 {total.toLocaleString()}건 · {page} / {totalPages} 페이지
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
            >
              이전
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              다음
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
