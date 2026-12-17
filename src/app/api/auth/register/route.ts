/* Register API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users, wallets, adminUsers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword, createSession, setSessionCookie, generateInviteCode, generateOtp } from '@/lib/auth';

// OTP store
const otpStore = new Map<string, { code: string; expires: number; purpose: string }>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, password, otp, inviteCode } = body;

    if (!phone || !password || !otp) {
      return NextResponse.json({ error: 'Phone, password, and OTP required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    // Verify OTP
    const otpKey = `${phone}:register`;
    const storedOtp = otpStore.get(otpKey);
    if (!storedOtp || storedOtp.expires < Date.now() || storedOtp.code !== otp) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 401 });
    }
    otpStore.delete(otpKey);

    // Check if phone already registered
    const existingUser = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
    if (existingUser[0]) {
      return NextResponse.json({ error: 'Phone already registered' }, { status: 409 });
    }

    // Validate invite code if provided
    let parentId: string | null = null;
    if (inviteCode) {
      const referrer = await db.select().from(users).where(eq(users.inviteCode, inviteCode.toUpperCase())).limit(1);
      if (!referrer[0]) {
        return NextResponse.json({ error: 'Invalid invite code' }, { status: 400 });
      }
      parentId = referrer[0].id;
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const userId = crypto.randomUUID();
    const newInviteCode = generateInviteCode();
    const now = Math.floor(Date.now() / 1000);

    await db.insert(users).values({
      id: userId,
      phone,
      passwordHash,
      inviteCode: newInviteCode,
      parentId,
      vipLevel: 0,
      vipExp: 0,
      status: 'active',
      kycStatus: 'none',
      referralCommissionRate: 0,
      createdAt: now,
      updatedAt: now,
    });

    // Create wallet
    await db.insert(wallets).values({ userId });

    // Create session
    const sessionToken = await createSession({
      userId,
      phone,
      vipLevel: 0,
    });

    // Set cookie
    await setSessionCookie(sessionToken);

    return NextResponse.json({
      user: {
        id: userId,
        phone,
        inviteCode: newInviteCode,
        vipLevel: 0,
        vipExp: 0,
        status: 'active',
      },
      session: { token: sessionToken },
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}