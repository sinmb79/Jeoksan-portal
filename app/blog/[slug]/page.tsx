import { supabase } from '@/lib/supabase';
import { BlogPost } from '@/lib/types';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Badge } from '@/components/ui/badge';

export const revalidate = 86400; // 24 hours

export async function generateStaticParams() {
  const { data } = await supabase
    .from('blog_posts')
    .select('slug')
    .eq('published', true);
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

async function getPost(slug: string): Promise<BlogPost | null> {
  const { data } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single();
  return data;
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        {post.category && (
          <Badge className="mb-3 bg-blue-100 text-blue-800 hover:bg-blue-100">{post.category}</Badge>
        )}
        <h1 className="text-2xl font-bold text-blue-900 mb-2">{post.title}</h1>
        <div className="text-sm text-gray-400">
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString('ko-KR')
            : new Date(post.created_at).toLocaleDateString('ko-KR')}
        </div>
      </div>

      {post.ai_generated && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-6 text-sm text-yellow-800 rounded">
          이 글은 AI 초안을 바탕으로 작성되었습니다. 전문가의 검토를 거쳤으나 실제 현장과 다를 수 있습니다.
        </div>
      )}

      <article className="prose prose-blue max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </article>

      {post.tags && post.tags.length > 0 && (
        <div className="mt-8 pt-4 border-t flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
          ))}
        </div>
      )}
    </div>
  );
}
