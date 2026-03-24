import { supabase } from '@/lib/supabase';
import { WorkCategory } from '@/lib/types';
import CostCalculator from '@/components/calculator/CostCalculator';

async function getCategories(): Promise<WorkCategory[]> {
  const { data } = await supabase
    .from('work_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return data ?? [];
}

export default async function CalculatorPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-blue-900 mb-2">공사비 계산기</h1>
      <p className="text-gray-500 text-sm mb-6">품목을 선택하고 수량을 입력하여 공사비를 산출하세요.</p>
      <CostCalculator categories={categories} />
    </div>
  );
}
