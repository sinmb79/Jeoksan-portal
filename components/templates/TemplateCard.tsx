'use client';

import { Template, WorkCategory } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface TemplateCardProps {
  template: Template;
}

export default function TemplateCard({ template }: TemplateCardProps) {
  const handleDownload = async () => {
    const res = await fetch(`/api/templates/download/${template.id}`, { method: 'POST' });
    if (res.ok) {
      const { file_path } = await res.json();
      window.open(file_path, '_blank');
    }
  };

  return (
    <div className="bg-white rounded-lg border p-4 flex flex-col gap-3 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-blue-900 text-sm leading-snug">{template.title}</h3>
        <Badge variant="outline" className="text-xs shrink-0">
          {template.file_type.toUpperCase()}
        </Badge>
      </div>
      {template.work_categories && (
        <Badge className="self-start text-xs bg-blue-100 text-blue-800 hover:bg-blue-100">
          {(template.work_categories as WorkCategory).name_ko}
        </Badge>
      )}
      {template.description && (
        <p className="text-xs text-gray-500 line-clamp-2">{template.description}</p>
      )}
      <div className="flex items-center justify-between mt-auto">
        <span className="text-xs text-gray-400">다운로드 {template.download_count}회</span>
        <Button size="sm" onClick={handleDownload} className="bg-blue-900 hover:bg-blue-800 text-xs">
          다운로드
        </Button>
      </div>
    </div>
  );
}
