/* VeerGame Clone — Auth Middleware */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySession } from '@/lib/auth';

const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',
  '/rpwd',
  '/downloadCenter',
  '/maintenance',
  '/api/auth/register',
  '/api/auth/login',
  '/api/auth/send-otp',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/webhooks/razorpay',
  '/api/webhooks/stripe',
  '/api/webhooks/blockbee',
];

const ADMIN_PATHS = ['/admin', '/api/admin'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  // Check if public path
  const isPublic = PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'));
  const isAdmin = ADMIN_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'));

  // Get session
  const sessionCookie = request.cookies.get('session');
  const token = sessionCookie?.value;
  const session = token ? await verifySession(token) : null;

  // Redirect logic
  if (!session) {
    if (!isPublic) {
      // Redirect to login with return URL
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('return', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // User is logged in - redirect away from auth pages
  if (pathname === '/login' || pathname === '/register' || pathname === '/rpwd') {
    return NextResponse.redirect(new URL('/main', request.url));
  }

  // Admin routes - check admin role (would need admin session)
  if (isAdmin) {
    // For now just allow - admin check would be in API routes
    return NextResponse.next();
  }

  // Add session to headers for API routes
  const response = NextResponse.next();
  response.headers.set('x-user-id', session.userId);
  response.headers.set('x-user-phone', session.phone);
  response.headers.set('x-user-vip', session.vipLevel.toString());

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)',
  ],
};