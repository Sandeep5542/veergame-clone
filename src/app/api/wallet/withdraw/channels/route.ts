/* Get Active Payment Channels for Withdrawal */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { paymentChannels } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    const channels = await db.select()
      .from(paymentChannels)
      .where(eq(paymentChannels.status, true))
      .orderBy(paymentChannels.priority);

    // Add default limits if not set
    const channelsWithDefaults = channels.map((c: any) => ({
      ...c,
      limits: c.limits && Object.keys(c.limits).length > 0
        ? c.limits
        : { min: 100, max: 500000, daily: 1000000 },
    }));

    return NextResponse.json({ channels: channelsWithDefaults });
  } catch (error) {
    console.error('Get withdrawal channels error:', error);
    return NextResponse.json({ error: 'Failed to fetch channels' }, { status: 500 });
  }
}