import { supabase } from '@/lib/supabase';
import { Template } from '@/lib/types';
import TemplateCard from '@/components/templates/TemplateCard';

async function getTemplates(): Promise<Template[]> {
  const { data } = await supabase
    .from('templates')
    .select('*, work_categories(name_ko)')
    .eq('is_visible', true)
    .order('created_at', { ascending: false });
  return data ?? [];
}

export default async function TemplatesPage() {
  const templates = await getTemplates();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-blue-900 mb-2">서식자료</h1>
      <p className="text-gray-500 text-sm mb-6">건설·건축 업무에 필요한 서식 파일을 무료로 다운로드 하세요.</p>
      {templates.length === 0 ? (
        <div className="text-center py-12 text-gray-400">등록된 서식이 없습니다.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {templates.map((t) => (
            <TemplateCard key={t.id} template={t} />
          ))}
        </div>
      )}
    </div>
  );
}
