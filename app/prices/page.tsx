'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { WorkCategory, UnitPrice } from '@/lib/types';
import PriceFilter from '@/components/prices/PriceFilter';
import PriceTable from '@/components/prices/PriceTable';

type SortKey = 'name' | 'total_asc' | 'total_desc' | 'updated';

function PricesContent() {
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<WorkCategory[]>([]);
  const [prices, setPrices] = useState<UnitPrice[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortKey>('updated');
  const [filters, setFilters] = useState({
    category_id: searchParams.get('category_id') ?? 'all',
    year: 'all',
    q: searchParams.get('q') ?? '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.data ?? []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      sort,
      ...(filters.category_id !== 'all' && { category_id: filters.category_id }),
      ...(filters.year !== 'all' && { year: filters.year }),
      ...(filters.q && { q: filters.q }),
    });
    fetch(`/api/prices?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setPrices(d.data ?? []);
        setTotal(d.total ?? 0);
      })
      .finally(() => setLoading(false));
  }, [page, sort, filters]);

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-blue-900 mb-6">단가표</h1>
      <PriceFilter
        categories={categories}
        onFilterChange={handleFilterChange}
        initialFilters={filters}
      />
      {loading ? (
        <div className="py-12 text-center text-gray-400">로딩 중...</div>
      ) : (
        <PriceTable
          prices={prices}
          sort={sort}
          onSortChange={(s) => { setSort(s); setPage(1); }}
          total={total}
          page={page}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

export default function PricesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-gray-400">로딩 중...</div>}>
      <PricesContent />
    </Suspense>
  );
}
