/* Wallet API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { wallets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const wallet = await db.select().from(wallets).where(eq(wallets.userId, session.userId)).limit(1);

    return NextResponse.json(wallet[0] || {
      userId: session.userId,
      inrBalance: 0,
      usdtBalance: 0,
      arbBalance: 0,
      frozenInr: 0,
      frozenUsdt: 0,
      frozenArb: 0,
    });
  } catch (error) {
    console.error('Wallet error:', error);
    return NextResponse.json({ error: 'Failed to fetch wallet' }, { status: 500 });
  }
}