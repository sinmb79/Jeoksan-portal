import { NextRequest } from 'next/server';

export function requireAdminAuth(request: NextRequest): boolean {
  const auth = request.headers.get('Authorization');
  if (!auth) return false;
  return auth === `Bearer ${process.env.ADMIN_SECRET}`;
}
