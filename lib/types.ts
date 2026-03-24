export type VerifyStatus = 'raw' | 'reviewed' | 'published' | 'rejected';

export interface WorkCategory {
  id: number;
  code: string;
  name_ko: string;
  name_en: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface UnitPrice {
  id: number;
  category_id: number | null;
  item_code: string;
  item_name: string;
  unit: string;
  labor_cost: number;
  material_cost: number;
  expense_cost: number;
  total_cost: number;
  standard_year: number;
  source_name: string;
  source_reference: string | null;
  collected_at: string;
  verified_status: VerifyStatus;
  verified_by: string | null;
  verified_at: string | null;
  confidence_note: string | null;
  disclaimer: string;
  notes: string | null;
  is_visible: boolean;
  updated_at: string;
  outlier_flag: boolean;
  work_categories?: WorkCategory;
}

export interface Template {
  id: number;
  title: string;
  category_id: number | null;
  file_path: string;
  file_type: 'xlsx' | 'pdf';
  description: string | null;
  download_count: number;
  is_visible: boolean;
  created_at: string;
  work_categories?: WorkCategory;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  summary: string | null;
  content: string;
  category: string | null;
  tags: string[] | null;
  ai_generated: boolean;
  reviewed_by: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface ImportLog {
  id: number;
  filename: string | null;
  total_rows: number | null;
  imported: number | null;
  skipped: number | null;
  errors: Record<string, unknown> | null;
  imported_by: string | null;
  created_at: string;
}

export interface PricesResponse {
  data: UnitPrice[];
  total: number;
  page: number;
}

export interface NormalizedRow {
  item_name_normalized: string;
  suggested_category_code: string;
  unit_normalized: string;
  is_duplicate_suspect: boolean;
  outlier_flag: boolean;
  confidence_note: string;
}
