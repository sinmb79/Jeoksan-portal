'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/prices', label: '단가표' },
  { href: '/calculator', label: '계산기' },
  { href: '/templates', label: '서식자료' },
  { href: '/blog', label: '블로그' },
  { href: '/about', label: '소개' },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-blue-900 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight">
          적산포털
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm hover:text-blue-200 transition-colors ${
                pathname.startsWith(link.href) ? 'text-blue-200 font-medium' : 'text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <nav className="flex md:hidden items-center gap-4">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-xs text-white hover:text-blue-200">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
