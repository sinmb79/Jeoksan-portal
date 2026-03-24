import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-blue-200">
            본 사이트의 단가 정보는 참고용이며 실제 공사비와 차이가 있을 수 있습니다.{' '}
            <Link href="/about" className="text-white underline hover:text-blue-200">
              자세히 →
            </Link>
          </div>
          <div className="flex gap-4 text-sm text-blue-200">
            <Link href="/about" className="hover:text-white">소개 및 면책조항</Link>
            <Link href="/prices" className="hover:text-white">단가표</Link>
            <Link href="/blog" className="hover:text-white">블로그</Link>
          </div>
        </div>
        <div className="mt-4 text-xs text-blue-300 text-center">
          © {new Date().getFullYear()} 적산포털. 건설·건축 전문가를 위한 참고 서비스.
        </div>
      </div>
    </footer>
  );
}
