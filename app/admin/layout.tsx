import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies();
  const adminToken = cookieStore.get('admin_token');

  if (!adminToken || adminToken.value !== process.env.ADMIN_SECRET) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-56 bg-blue-900 text-white min-h-screen flex flex-col">
        <div className="p-4 font-bold text-lg border-b border-blue-800">관리자</div>
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/admin" className="block px-3 py-2 rounded hover:bg-blue-800 text-sm">
            대시보드
          </Link>
          <Link href="/admin/import" className="block px-3 py-2 rounded hover:bg-blue-800 text-sm">
            단가 가져오기
          </Link>
          <Link href="/admin/prices" className="block px-3 py-2 rounded hover:bg-blue-800 text-sm">
            단가 검토
          </Link>
          <Link href="/admin/blog" className="block px-3 py-2 rounded hover:bg-blue-800 text-sm">
            블로그 관리
          </Link>
        </nav>
        <div className="p-4 border-t border-blue-800">
          <Link href="/" className="text-xs text-blue-300 hover:text-white">← 사이트로</Link>
        </div>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
