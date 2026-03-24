import ImportForm from '@/components/admin/ImportForm';

export default function AdminImportPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-blue-900">단가 가져오기</h1>
      <p className="text-sm text-gray-500">CSV 파일을 업로드하면 AI가 품목명을 정규화하고 이상값을 표시합니다.</p>
      <ImportForm />
    </div>
  );
}
