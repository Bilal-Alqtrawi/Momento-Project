import { NextResponse, type NextRequest } from 'next/server';

/**
 * 1) صفحات الحساب بدون cookie جلسة بتروح على /login (والتحقق الفعلي من الجلسة بالصفحة نفسها).
 * 2) رابط الإحالة ?ref= بينحفظ 30 يوم لحد ما الزائر يسجّل.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;

  if (pathname !== '/') {
    if (request.cookies.has('momento_session')) return NextResponse.next();
    const login = new URL('/login', request.url);
    login.searchParams.set('next', pathname + search);
    return NextResponse.redirect(login);
  }

  const response = NextResponse.next();
  const ref = searchParams.get('ref');
  if (ref && /^[\w-]{1,32}$/.test(ref)) response.cookies.set('momento_ref', ref, { maxAge: 30 * 86_400, path: '/', sameSite: 'lax', httpOnly: true });
  return response;
}

export const config = { matcher: ['/', '/account/:path*', '/org/:path*'] };
