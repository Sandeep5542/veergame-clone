/* Login API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users, wallets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { verifyPassword, createSession, setSessionCookie } from '@/lib/auth';

// OTP store (same as send-otp)
const otpStore = new Map<string, { code: string; expires: number; purpose: string }>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, password, otp } = body;

    if (!phone || !password || !otp) {
      return NextResponse.json({ error: 'Phone, password, and OTP required' }, { status: 400 });
    }

    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    // Verify OTP
    const otpKey = `${phone}:login`;
    const storedOtp = otpStore.get(otpKey);
    if (!storedOtp || storedOtp.expires < Date.now() || storedOtp.code !== otp) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 401 });
    }
    otpStore.delete(otpKey);

    // Find user
    const user = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
    if (!user[0]) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (user[0].status === 'banned') {
      return NextResponse.json({ error: 'Account banned' }, { status: 403 });
    }

    // Verify password
    const validPassword = await verifyPassword(password, user[0].passwordHash);
    if (!validPassword) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Check 2FA
    if (user[0].google2faEnabled) {
      // Would need 2FA verification step
      return NextResponse.json({ error: '2FA required', require2fa: true }, { status: 401 });
    }

    // Update last login
    const now = Math.floor(Date.now() / 1000);
    await db.update(users)
      .set({ lastLoginAt: now, lastLoginIp: request.headers.get('x-forwarded-for') || 'unknown' })
      .where(eq(users.id, user[0].id));

    // Ensure wallet exists
    const wallet = await db.select().from(wallets).where(eq(wallets.userId, user[0].id)).limit(1);
    if (!wallet[0]) {
      await db.insert(wallets).values({ userId: user[0].id });
    }

    // Create session
    const sessionToken = await createSession({
      userId: user[0].id,
      phone: user[0].phone,
      vipLevel: user[0].vipLevel,
    });

    // Set cookie
    await setSessionCookie(sessionToken);

    return NextResponse.json({
      user: {
        id: user[0].id,
        phone: user[0].phone,
        email: user[0].email,
        inviteCode: user[0].inviteCode,
        vipLevel: user[0].vipLevel,
        vipExp: user[0].vipExp,
        status: user[0].status,
      },
      session: { token: sessionToken },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}