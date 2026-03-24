'use client';

import { useState, useEffect } from 'react';
import { BlogPost } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Badge } from '@/components/ui/badge';

function getAdminToken() {
  return document.cookie.split('; ').find(r => r.startsWith('admin_token='))?.split('=')[1] ?? '';
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [keywords, setKeywords] = useState('');
  const [category, setCategory] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genResult, setGenResult] = useState('');

  const fetchPosts = () => {
    // Use admin client via API
    fetch('/api/admin/blog/list', { headers: { Authorization: `Bearer ${getAdminToken()}` } })
      .then((r) => r.json())
      .then((d) => setPosts(d.data ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGenResult('');
    try {
      const res = await fetch('/api/admin/blog/generate-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getAdminToken()}`,
        },
        body: JSON.stringify({
          title,
          keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
          category,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGenResult(`초안 생성 완료: /blog/${data.slug}`);
        setTitle('');
        setKeywords('');
        fetchPosts();
      } else {
        setGenResult(`오류: ${data.error}`);
      }
    } finally {
      setGenerating(false);
    }
  };

  const togglePublish = async (post: BlogPost) => {
    await fetch(`/api/admin/blog/publish/${post.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAdminToken()}`,
      },
      body: JSON.stringify({ published: !post.published }),
    });
    fetchPosts();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-blue-900">블로그 관리</h1>

      {/* Generate form */}
      <div className="bg-white rounded-lg border p-6">
        <h2 className="font-semibold mb-4">AI 초안 생성</h2>
        <form onSubmit={handleGenerate} className="space-y-3 max-w-md">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="포스트 제목" required />
          <Input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="키워드 (쉼표 구분)" />
          <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="카테고리" />
          <Button type="submit" disabled={generating} className="bg-blue-900 hover:bg-blue-800">
            {generating ? '생성 중...' : 'AI 초안 생성'}
          </Button>
          {genResult && <p className="text-sm text-green-700">{genResult}</p>}
        </form>
      </div>

      {/* Posts list */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-blue-50 border-b">
            <tr>
              <th className="px-4 py-2 text-left">제목</th>
              <th className="px-4 py-2 text-center">상태</th>
              <th className="px-4 py-2 text-center">날짜</th>
              <th className="px-4 py-2 text-center">작업</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="py-8 text-center text-gray-400">로딩 중...</td></tr>
            ) : posts.length === 0 ? (
              <tr><td colSpan={4} className="py-8 text-center text-gray-400">포스트 없음</td></tr>
            ) : posts.map((post) => (
              <tr key={post.id} className="border-b last:border-0">
                <td className="px-4 py-2 max-w-[300px] truncate" title={post.title}>{post.title}</td>
                <td className="px-4 py-2 text-center">
                  <div className="flex gap-1 justify-center flex-wrap">
                    <Badge variant={post.published ? 'default' : 'outline'} className="text-xs">
                      {post.published ? '게시됨' : '임시저장'}
                    </Badge>
                    {post.ai_generated && (
                      <Badge variant="outline" className="text-xs text-yellow-700 border-yellow-400">AI</Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2 text-center text-gray-400 text-xs">
                  {new Date(post.created_at).toLocaleDateString('ko-KR')}
                </td>
                <td className="px-4 py-2 text-center">
                  <Button
                    size="sm"
                    variant={post.published ? 'outline' : 'default'}
                    className="text-xs h-7"
                    onClick={() => togglePublish(post)}
                  >
                    {post.published ? '숨기기' : '게시'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
