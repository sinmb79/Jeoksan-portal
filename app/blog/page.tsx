import { supabase } from '@/lib/supabase';
import { BlogPost } from '@/lib/types';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

async function getPosts(): Promise<BlogPost[]> {
  const { data } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('published', true)
    .order('published_at', { ascending: false });
  return data ?? [];
}

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-blue-900 mb-6">블로그</h1>
      {posts.length === 0 ? (
        <div className="text-center py-12 text-gray-400">게시된 글이 없습니다.</div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`}>
              <div className="bg-white rounded-lg border p-5 hover:shadow-sm hover:border-blue-300 transition-all">
                <div className="flex items-start gap-3 flex-wrap mb-2">
                  {post.category && (
                    <Badge className="text-xs bg-blue-100 text-blue-800 hover:bg-blue-100">
                      {post.category}
                    </Badge>
                  )}
                  {post.ai_generated && (
                    <Badge variant="outline" className="text-xs text-yellow-700 border-yellow-400">
                      AI 초안
                    </Badge>
                  )}
                </div>
                <h2 className="font-semibold text-blue-900 mb-1">{post.title}</h2>
                {post.summary && <p className="text-sm text-gray-500 line-clamp-2">{post.summary}</p>}
                <div className="text-xs text-gray-400 mt-2">
                  {post.published_at
                    ? new Date(post.published_at).toLocaleDateString('ko-KR')
                    : new Date(post.created_at).toLocaleDateString('ko-KR')}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
