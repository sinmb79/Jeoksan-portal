import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase-admin';
import { requireAdminAuth } from '@/lib/admin-auth';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(request: NextRequest) {
  if (!requireAdminAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { title, keywords, category } = await request.json();

  const message = await anthropic.messages.create({
    model: 'claude-3-5-haiku-20241022',
    max_tokens: 2500,
    messages: [
      {
        role: 'user',
        content: `건설·건축 전문가를 위한 한국어 블로그 포스트를 작성해주세요.
제목: ${title}
키워드: ${(keywords as string[]).join(', ')}
카테고리: ${category}

마크다운 형식으로 작성해주세요. 약 800-1200자.
실무에 도움이 되는 실용적인 내용으로 작성해주세요.`,
      },
    ],
  });

  const content = (message.content[0] as { text: string }).text;

  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9가-힣\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 200) +
    '-' +
    Date.now();

  const admin = getAdminClient();
  const { data, error } = await admin
    .from('blog_posts')
    .insert({
      slug,
      title,
      content,
      summary: content.substring(0, 200).replace(/[#*\n]/g, ' '),
      category: category || null,
      tags: keywords || [],
      ai_generated: true,
      published: false,
    })
    .select('id, slug')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ post_id: data.id, slug: data.slug });
}
