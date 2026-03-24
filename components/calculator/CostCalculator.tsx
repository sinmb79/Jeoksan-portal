'use client';

import { useState, useEffect } from 'react';
import { WorkCategory, UnitPrice } from '@/lib/types';
import { formatKRW, formatNumber } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface CalcRow {
  id: number;
  item: UnitPrice;
  quantity: number;
}

interface CostCalculatorProps {
  categories: WorkCategory[];
}

export default function CostCalculator({ categories }: CostCalculatorProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [items, setItems] = useState<UnitPrice[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('1');
  const [rows, setRows] = useState<CalcRow[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  useEffect(() => {
    if (!selectedCategoryId || selectedCategoryId === 'all') {
      setItems([]);
      return;
    }
    setLoadingItems(true);
    fetch(`/api/prices?category_id=${selectedCategoryId}&limit=200`)
      .then((r) => r.json())
      .then((d) => setItems(d.data ?? []))
      .finally(() => setLoadingItems(false));
  }, [selectedCategoryId]);

  const handleAdd = () => {
    const item = items.find((i) => String(i.id) === selectedItemId);
    if (!item) return;
    const qty = parseFloat(quantity) || 1;
    setRows((prev) => [...prev, { id: Date.now(), item, quantity: qty }]);
    setSelectedItemId('');
    setQuantity('1');
  };

  const handleRemove = (id: number) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const totals = rows.reduce(
    (acc, r) => ({
      labor: acc.labor + r.item.labor_cost * r.quantity,
      material: acc.material + r.item.material_cost * r.quantity,
      expense: acc.expense + r.item.expense_cost * r.quantity,
      total: acc.total + r.item.total_cost * r.quantity,
    }),
    { labor: 0, material: 0, expense: 0, total: 0 }
  );

  const handlePrint = () => window.print();

  const handleCopy = () => {
    const lines = rows
      .map(
        (r) =>
          `${r.item.item_name}\t${r.quantity}${r.item.unit}\t${formatNumber(r.item.total_cost * r.quantity)}원`
      )
      .join('\n');
    const summary = `\n합계: ${formatKRW(totals.total)}`;
    navigator.clipboard.writeText(lines + summary);
  };

  return (
    <div className="space-y-6">
      {/* Add item form */}
      <div className="bg-white rounded-lg border p-4">
        <h2 className="font-semibold mb-4 text-blue-900">품목 추가</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[160px]">
            <label className="text-xs text-gray-500 mb-1 block">공종</label>
            <Select value={selectedCategoryId} onValueChange={(v) => setSelectedCategoryId(v ?? '')}>
              <SelectTrigger>
                <SelectValue placeholder="공종 선택" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name_ko}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-gray-500 mb-1 block">품목</label>
            <Select value={selectedItemId} onValueChange={(v) => setSelectedItemId(v ?? '')} disabled={loadingItems || items.length === 0}>
              <SelectTrigger>
                <SelectValue placeholder={loadingItems ? '로딩 중...' : '품목 선택'} />
              </SelectTrigger>
              <SelectContent>
                {items.map((i) => (
                  <SelectItem key={i.id} value={String(i.id)}>
                    {i.item_name} ({i.unit})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-28">
            <label className="text-xs text-gray-500 mb-1 block">수량</label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <Button onClick={handleAdd} disabled={!selectedItemId} className="bg-blue-900 hover:bg-blue-800">
            추가
          </Button>
        </div>
      </div>

      {/* Results */}
      {rows.length > 0 && (
        <div>
          <div className="bg-yellow-50 border border-yellow-600 rounded p-3 mb-4 text-yellow-800 text-sm">
            ⚠ 산출 결과는 참고용입니다. 실제 공사 계약·견적에 직접 사용 시 반드시 전문가 검토가 필요합니다.
          </div>
          <div className="bg-white rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-900 text-white">
                <tr>
                  <th className="px-3 py-2 text-left">품목명</th>
                  <th className="px-3 py-2 text-center">수량</th>
                  <th className="px-3 py-2 text-right">노무비</th>
                  <th className="px-3 py-2 text-right">재료비</th>
                  <th className="px-3 py-2 text-right">경비</th>
                  <th className="px-3 py-2 text-right">합계</th>
                  <th className="px-3 py-2 text-center">삭제</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={r.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                    <td className="px-3 py-2 font-medium">{r.item.item_name}</td>
                    <td className="px-3 py-2 text-center">{r.quantity} {r.item.unit}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(r.item.labor_cost * r.quantity)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(r.item.material_cost * r.quantity)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(r.item.expense_cost * r.quantity)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-blue-900">
                      {formatKRW(r.item.total_cost * r.quantity)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => handleRemove(r.id)}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
                <tr className="bg-blue-900 text-white font-bold">
                  <td className="px-3 py-2" colSpan={2}>합계</td>
                  <td className="px-3 py-2 text-right">{formatKRW(totals.labor)}</td>
                  <td className="px-3 py-2 text-right">{formatKRW(totals.material)}</td>
                  <td className="px-3 py-2 text-right">{formatKRW(totals.expense)}</td>
                  <td className="px-3 py-2 text-right">{formatKRW(totals.total)}</td>
                  <td className="px-3 py-2"></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              인쇄
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              텍스트 복사
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
