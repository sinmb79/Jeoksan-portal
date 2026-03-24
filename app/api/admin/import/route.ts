import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase-admin';
import { requireAdminAuth } from '@/lib/admin-auth';
import Anthropic from '@anthropic-ai/sdk';
import Papa from 'papaparse';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const NORMALIZATION_SYSTEM = `You are a Korean construction cost data analyst.
You receive raw CSV rows and return ONLY valid JSON. No explanation, no markdown.`;

function buildPrompt(sourceName: string, rows: object[]): string {
  return `Normalize these unit price rows from source: "${sourceName}".
For each row, return:
- item_name_normalized: string (clean, consistent Korean term)
- suggested_category_code: string (one of: RC, STEEL, TILE, WATERP, PAINT, WINDOW, INSUL, EARTH, FOUND, MASONRY, CARP, GLASS, STONE, ROOF, SANIT, ROAD, RETAIN, DRAIN, ELEC)
- unit_normalized: string (standard unit)
- is_duplicate_suspect: boolean
- outlier_flag: boolean (true if price seems statistically unusual)
- confidence_note: string (brief note if flagged)

Raw rows:
${JSON.stringify(rows, null, 2)}

Return a JSON array only.`;
}

export async function POST(request: NextRequest) {
  if (!requireAdminAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const source_name = formData.get('source_name') as string;
  const source_reference = formData.get('source_reference') as string;
  const collected_at = formData.get('collected_at') as string;
  const standard_year = parseInt(formData.get('standard_year') as string);

  if (!file || !source_name || !collected_at || !standard_year) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const csvText = await file.text();
  const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
  const rows = parsed.data as Record<string, string>[];

  // Normalize in batches of 20
  const BATCH_SIZE = 20;
  const normalizedRows: Record<string, unknown>[] = [];

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    try {
      const msg = await anthropic.messages.create({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 4096,
        system: NORMALIZATION_SYSTEM,
        messages: [{ role: 'user', content: buildPrompt(source_name, batch) }],
      });
      const normalized = JSON.parse((msg.content[0] as { text: string }).text);
      for (let j = 0; j < batch.length; j++) {
        normalizedRows.push({ ...batch[j], ...normalized[j] });
      }
    } catch {
      for (const row of batch) {
        normalizedRows.push({ ...row, outlier_flag: false, is_duplicate_suspect: false });
      }
    }
  }

  // Find category IDs
  const admin = getAdminClient();
  const { data: categories } = await admin.from('work_categories').select('id, code');
  const codeToId = Object.fromEntries((categories ?? []).map((c) => [c.code, c.id]));

  // Insert rows
  const insertRows = normalizedRows.map((row) => ({
    item_code: String(row.item_code ?? `IMP-${Date.now()}-${Math.random()}`),
    item_name: String(row.item_name_normalized ?? row.item_name ?? ''),
    unit: String(row.unit_normalized ?? row.unit ?? '식'),
    labor_cost: parseInt(String(row.labor_cost ?? 0)) || 0,
    material_cost: parseInt(String(row.material_cost ?? 0)) || 0,
    expense_cost: parseInt(String(row.expense_cost ?? 0)) || 0,
    standard_year,
    source_name,
    source_reference: source_reference || null,
    collected_at,
    verified_status: 'raw' as const,
    is_visible: false,
    category_id: codeToId[String(row.suggested_category_code)] ?? null,
    outlier_flag: Boolean(row.outlier_flag),
    confidence_note: String(row.confidence_note ?? ''),
  }));

  const { error: insertError } = await admin.from('unit_prices').insert(insertRows);
  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  // Log import
  await admin.from('import_logs').insert({
    filename: file.name,
    total_rows: rows.length,
    imported: insertRows.length,
    skipped: 0,
    imported_by: 'admin',
  });

  return NextResponse.json({
    total: rows.length,
    imported: insertRows.length,
    preview: normalizedRows.slice(0, 10),
  });
}
