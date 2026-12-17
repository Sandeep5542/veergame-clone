/* Admin Payment Channel Update API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { paymentChannels, adminActions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const { id } = await params;
    const body = await request.json();
    const { config, status, priority } = body;

    const channel = await db.select().from(paymentChannels).where(eq(paymentChannels.id, id)).limit(1);
    if (!channel[0]) {
      return NextResponse.json({ error: 'Payment channel not found' }, { status: 404 });
    }

    const before = { ...channel[0] };
    const updates: Record<string, any> = { updatedAt: Math.floor(Date.now() / 1000) };

    if (config !== undefined) {
      updates.config = typeof config === 'string' ? config : JSON.stringify(config);
    }
    if (typeof status === 'boolean') {
      updates.status = status;
    }
    if (typeof priority === 'number') {
      updates.priority = priority;
    }

    await db.update(paymentChannels).set(updates).where(eq(paymentChannels.id, id));

    // Log admin action
    await db.insert(adminActions).values({
      id: crypto.randomUUID(),
      adminId: 'admin-current',
      action: 'payment_channel.update',
      targetType: 'payment_channel',
      targetId: id,
      before,
      after: { ...before, ...updates },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: Math.floor(Date.now() / 1000),
    });

    const updated = await db.select().from(paymentChannels).where(eq(paymentChannels.id, id)).limit(1);
    return NextResponse.json({ channel: updated[0] });
  } catch (error) {
    console.error('Admin payment channel update error:', error);
    return NextResponse.json({ error: 'Failed to update payment channel' }, { status: 500 });
  }
}