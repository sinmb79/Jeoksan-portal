import ReviewQueue from '@/components/admin/ReviewQueue';

export default function AdminPricesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-blue-900">단가 검토</h1>
      <p className="text-sm text-gray-500">가져온 단가를 검토하고 게시하세요. 이상값(⚠)은 주의가 필요합니다.</p>
      <ReviewQueue />
    </div>
  );
}
