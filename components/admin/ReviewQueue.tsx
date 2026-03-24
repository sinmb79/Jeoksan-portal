'use client';

import { useState, useEffect } from 'react';
import { UnitPrice } from '@/lib/types';
import { formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function getAdminToken() {
  return document.cookie.split('; ').find(r => r.startsWith('admin_token='))?.split('=')[1] ?? '';
}

export default function ReviewQueue() {
  const [items, setItems] = useState<UnitPrice[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  const fetchQueue = () => {
    setLoading(true);
    fetch('/api/admin/review-queue', {
      headers: { Authorization: `Bearer ${getAdminToken()}` },
    })
      .then((r) => r.json())
      .then((d) => setItems(d.data ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchQueue(); }, []);

  const updateItem = async (id: number, body: object) => {
    await fetch(`/api/admin/prices/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAdminToken()}`,
      },
      body: JSON.stringify(body),
    });
    fetchQueue();
  };

  const bulkAction = async (action: 'publish' | 'reject') => {
    const ids = Array.from(selected);
    const body = action === 'publish'
      ? { verified_status: 'published' }
      : { verified_status: 'rejected' };
    await Promise.all(ids.map((id) => updateItem(id, body)));
    setSelected(new Set());
  };

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) return <div className="text-gray-400 py-8 text-center">로딩 중...</div>;

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <div className="bg-white rounded-lg border p-8 text-center text-gray-400">검토 대기 항목 없음</div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{items.length}건 대기 중</span>
            {selected.size > 0 && (
              <>
                <Button size="sm" className="bg-green-700 hover:bg-green-800" onClick={() => bulkAction('publish')}>
                  선택 게시 ({selected.size})
                </Button>
                <Button size="sm" variant="destructive" onClick={() => bulkAction('reject')}>
                  선택 거부 ({selected.size})
                </Button>
              </>
            )}
          </div>
          <div className="bg-white rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-center w-8">
                    <input
                      type="checkbox"
                      onChange={(e) =>
                        setSelected(e.target.checked ? new Set(items.map((i) => i.id)) : new Set())
                      }
                      checked={selected.size === items.length && items.length > 0}
                    />
                  </th>
                  <th className="px-3 py-2 text-left">품목명</th>
                  <th className="px-3 py-2 text-center">공종</th>
                  <th className="px-3 py-2 text-right">합계</th>
                  <th className="px-3 py-2 text-center">상태</th>
                  <th className="px-3 py-2 text-center">플래그</th>
                  <th className="px-3 py-2 text-center">작업</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className={`border-b last:border-0 ${item.outlier_flag ? 'bg-red-50' : ''}`}
                  >
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={selected.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                      />
                    </td>
                    <td className="px-3 py-2 font-medium max-w-[200px] truncate" title={item.item_name}>
                      {item.item_name}
                    </td>
                    <td className="px-3 py-2 text-center text-xs text-gray-500">
                      {(item.work_categories as { name_ko?: string } | undefined)?.name_ko ?? '-'}
                    </td>
                    <td className="px-3 py-2 text-right">{formatNumber(item.total_cost)}</td>
                    <td className="px-3 py-2 text-center">
                      <Badge variant="outline" className="text-xs">
                        {item.verified_status}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-center">
                      {item.outlier_flag && <span title={item.confidence_note ?? ''}>⚠ 이상값</span>}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="flex gap-1 justify-center">
                        <Button
                          size="sm"
                          className="text-xs bg-green-700 hover:bg-green-800 h-7 px-2"
                          onClick={() => updateItem(item.id, { verified_status: 'published' })}
                        >
                          게시
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="text-xs h-7 px-2"
                          onClick={() => updateItem(item.id, { verified_status: 'rejected' })}
                        >
                          거부
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
