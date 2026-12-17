/* Admin Payment Channels API - List, Configure */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { paymentChannels, adminActions } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    const channels = await db.select().from(paymentChannels).orderBy(paymentChannels.priority);
    return NextResponse.json({ data: channels });
  } catch (error) {
    console.error('Admin payments list error:', error);
    return NextResponse.json({ error: 'Failed to fetch payment channels' }, { status: 500 });
  }
}