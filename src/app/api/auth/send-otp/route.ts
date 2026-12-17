/* Send OTP API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { generateOtp } from '@/lib/auth';

// In production, integrate with Twilio/MSG91
// For now, we'll store OTP in database (or use a simple in-memory store for demo)

const otpStore = new Map<string, { code: string; expires: number; purpose: string }>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, purpose } = body;

    if (!phone || phone.length < 10) {
      return NextResponse.json({ error: 'Valid phone number required' }, { status: 400 });
    }

    if (!['login', 'register', 'reset_password', 'bind_phone'].includes(purpose)) {
      return NextResponse.json({ error: 'Invalid purpose' }, { status: 400 });
    }

    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    // Check if user exists for login
    if (purpose === 'login') {
      const user = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
      if (!user[0]) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      if (user[0].status === 'banned') {
        return NextResponse.json({ error: 'Account banned' }, { status: 403 });
      }
    }

    // Check if user exists for register
    if (purpose === 'register') {
      const user = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
      if (user[0]) {
        return NextResponse.json({ error: 'Phone already registered' }, { status: 409 });
      }
    }

    // Generate OTP
    const code = generateOtp(6);
    const expires = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Store OTP (in production, send via SMS)
    otpStore.set(`${phone}:${purpose}`, { code, expires, purpose });

    console.log(`OTP for ${phone} (${purpose}): ${code}`); // Demo only

    // In production: send via Twilio/MSG91
    // await sendSms(phone, `Your OTP is ${code}. Valid for 5 minutes.`);

    return NextResponse.json({ sent: true, message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
  }
}