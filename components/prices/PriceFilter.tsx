'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WorkCategory } from '@/lib/types';

interface FilterState {
  category_id: string;
  year: string;
  q: string;
}

interface PriceFilterProps {
  categories: WorkCategory[];
  onFilterChange: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
}

export default function PriceFilter({ categories, onFilterChange, initialFilters }: PriceFilterProps) {
  const [filters, setFilters] = useState<FilterState>({
    category_id: initialFilters?.category_id ?? 'all',
    year: initialFilters?.year ?? 'all',
    q: initialFilters?.q ?? '',
  });
  const [debouncedQ, setDebouncedQ] = useState(filters.q);
  const onFilterChangeRef = useRef(onFilterChange);
  onFilterChangeRef.current = onFilterChange;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(filters.q), 300);
    return () => clearTimeout(timer);
  }, [filters.q]);

  useEffect(() => {
    onFilterChangeRef.current({ ...filters, q: debouncedQ });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category_id, filters.year, debouncedQ]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="flex flex-wrap gap-3 items-end p-4 bg-white rounded-lg border mb-4">
      <div className="flex-1 min-w-[180px]">
        <label className="text-xs text-gray-500 mb-1 block">공종</label>
        <Select
          value={filters.category_id}
          onValueChange={(v) => setFilters((f) => ({ ...f, category_id: v ?? 'all' }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="전체 공종" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 공종</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.name_ko}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="min-w-[120px]">
        <label className="text-xs text-gray-500 mb-1 block">기준년도</label>
        <Select
          value={filters.year}
          onValueChange={(v) => setFilters((f) => ({ ...f, year: v ?? 'all' }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="전체" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>{y}년</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 min-w-[200px]">
        <label className="text-xs text-gray-500 mb-1 block">품목 검색</label>
        <Input
          placeholder="품목명 검색..."
          value={filters.q}
          onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
        />
      </div>
    </div>
  );
}
