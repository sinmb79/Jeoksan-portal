import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category_id = searchParams.get('category_id');
  const year = searchParams.get('year');
  const q = searchParams.get('q');
  const page = parseInt(searchParams.get('page') ?? '1');
  const limit = parseInt(searchParams.get('limit') ?? '50');
  const sort = searchParams.get('sort') ?? 'updated';

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('unit_prices')
    .select('*, work_categories(name_ko, code)', { count: 'exact' })
    .eq('is_visible', true);

  if (category_id && category_id !== 'all') query = query.eq('category_id', category_id);
  if (year && year !== 'all') query = query.eq('standard_year', parseInt(year));
  if (q) query = query.ilike('item_name', `%${q}%`);

  const sortMap: Record<string, { col: string; asc: boolean }> = {
    name: { col: 'item_name', asc: true },
    total_asc: { col: 'total_cost', asc: true },
    total_desc: { col: 'total_cost', asc: false },
    updated: { col: 'updated_at', asc: false },
  };
  const s = sortMap[sort] ?? sortMap.updated;
  query = query.order(s.col, { ascending: s.asc }).range(from, to);

  const { data, error, count } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data, total: count ?? 0, page });
}
