'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function SearchBar() {
  const [q, setQ] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/prices?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="품목명으로 단가 검색 (예: 콘크리트 타설)"
        className="flex-1"
      />
      <Button type="submit" className="bg-blue-900 hover:bg-blue-800">검색</Button>
    </form>
  );
}
