'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';


interface PreviewRow {
  item_code?: string;
  item_name?: string;
  item_name_normalized?: string;
  unit?: string;
  unit_normalized?: string;
  labor_cost?: number;
  material_cost?: number;
  expense_cost?: number;
  suggested_category_code?: string;
  outlier_flag?: boolean;
  is_duplicate_suspect?: boolean;
  confidence_note?: string;
}

export default function ImportForm() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sourceName, setSourceName] = useState('');
  const [sourceRef, setSourceRef] = useState('');
  const [collectedAt, setCollectedAt] = useState('');
  const [standardYear, setStandardYear] = useState(String(new Date().getFullYear()));
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<PreviewRow[]>([]);
  const [result, setResult] = useState<{ total: number; imported: number } | null>(null);
  const [error, setError] = useState('');

  const adminToken = typeof window !== 'undefined' ? document.cookie
    .split('; ').find(r => r.startsWith('admin_token='))?.split('=')[1] ?? '' : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !sourceName || !collectedAt) {
      setError('필수 항목을 모두 입력해주세요.');
      return;
    }
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('source_name', sourceName);
    formData.append('source_reference', sourceRef);
    formData.append('collected_at', collectedAt);
    formData.append('standard_year', standardYear);

    try {
      const res = await fetch('/api/admin/import', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPreview(data.preview ?? []);
      setResult({ total: data.total, imported: data.imported });
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 3 && result) {
    return (
      <div className="bg-white rounded-lg border p-6 space-y-4">
        <div className="text-green-700 font-semibold">
          ✓ 가져오기 완료: 총 {result.total}건 중 {result.imported}건 처리
        </div>
        <p className="text-sm text-gray-500">단가 검토 페이지에서 검토 후 게시하세요.</p>
        <div className="space-y-2">
          <h3 className="font-medium text-sm">미리보기 (상위 10건)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border px-2 py-1 text-left">원본 품목명</th>
                  <th className="border px-2 py-1 text-left">정규화 품목명</th>
                  <th className="border px-2 py-1 text-center">공종</th>
                  <th className="border px-2 py-1 text-center">이상</th>
                  <th className="border px-2 py-1 text-center">중복의심</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr
                    key={i}
                    className={row.outlier_flag ? 'bg-red-50' : row.is_duplicate_suspect ? 'bg-yellow-50' : ''}
                  >
                    <td className="border px-2 py-1">{row.item_name}</td>
                    <td className="border px-2 py-1">{row.item_name_normalized}</td>
                    <td className="border px-2 py-1 text-center">{row.suggested_category_code}</td>
                    <td className="border px-2 py-1 text-center">{row.outlier_flag ? '⚠' : '-'}</td>
                    <td className="border px-2 py-1 text-center">{row.is_duplicate_suspect ? '⚠' : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <Button onClick={() => { setStep(1); setFile(null); setResult(null); setPreview([]); }}>
          다시 가져오기
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border p-6 space-y-4 max-w-lg">
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium mb-1 block">출처명 *</label>
          <Input
            value={sourceName}
            onChange={(e) => setSourceName(e.target.value)}
            placeholder="예: 국토교통부 표준품셈 2024"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">출처 참조 (URL 또는 고시번호)</label>
          <Input
            value={sourceRef}
            onChange={(e) => setSourceRef(e.target.value)}
            placeholder="예: https://... 또는 고시번호 2024-123"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">수집일 *</label>
            <Input type="date" value={collectedAt} onChange={(e) => setCollectedAt(e.target.value)} required />
          </div>
          <div className="w-28">
            <label className="text-sm font-medium mb-1 block">기준년도 *</label>
            <Input
              type="number"
              value={standardYear}
              onChange={(e) => setStandardYear(e.target.value)}
              min="2000"
              max="2099"
              required
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">CSV 파일 *</label>
          <p className="text-xs text-gray-400 mb-2">컬럼: item_code, item_name, unit, labor_cost, material_cost, expense_cost</p>
          <Input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
        </div>
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <Button type="submit" disabled={loading} className="bg-blue-900 hover:bg-blue-800">
        {loading ? 'AI 정규화 중...' : 'CSV 가져오기'}
      </Button>
    </form>
  );
}
