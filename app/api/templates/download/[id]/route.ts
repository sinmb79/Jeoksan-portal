import { NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase-admin';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const admin = getAdminClient();

  const { data, error } = await admin
    .from('templates')
    .select('file_path')
    .eq('id', params.id)
    .eq('is_visible', true)
    .single();

  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Atomic increment via SQL function
  try {
    await admin.rpc('increment_download_count', { template_id: parseInt(params.id) });
  } catch {
    // fallback if function not created yet
  }

  return NextResponse.json({ file_path: data.file_path });
}
