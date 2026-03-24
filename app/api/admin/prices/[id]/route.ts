import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase-admin';
import { requireAdminAuth } from '@/lib/admin-auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!requireAdminAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = getAdminClient();
  const body = await request.json();
  const { verified_status, confidence_note, is_visible, item_name, notes,
    labor_cost, material_cost, expense_cost } = body;

  const updateData: Record<string, unknown> = {};
  if (item_name !== undefined) updateData.item_name = item_name;
  if (notes !== undefined) updateData.notes = notes;
  if (confidence_note !== undefined) updateData.confidence_note = confidence_note;
  if (labor_cost !== undefined) updateData.labor_cost = labor_cost;
  if (material_cost !== undefined) updateData.material_cost = material_cost;
  if (expense_cost !== undefined) updateData.expense_cost = expense_cost;
  if (verified_status !== undefined) {
    updateData.verified_status = verified_status;
    if (verified_status === 'published') {
      updateData.is_visible = true;
      updateData.verified_at = new Date().toISOString();
    } else if (verified_status === 'rejected') {
      updateData.is_visible = false;
    }
  }
  if (is_visible !== undefined) updateData.is_visible = is_visible;

  const { data, error } = await admin
    .from('unit_prices')
    .update(updateData)
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
