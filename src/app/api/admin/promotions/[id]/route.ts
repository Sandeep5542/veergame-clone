/* Admin Promotion Config Update API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { promotions, vipLevels, strongBoxes, adminActions } from '@/db/schema';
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
    const { config, status, type } = body;

    // Determine which table to update based on type
    let table, before;

    if (type === 'vip') {
      const vip = await db.select().from(vipLevels).where(eq(vipLevels.level, parseInt(id))).limit(1);
      if (!vip[0]) return NextResponse.json({ error: 'VIP level not found' }, { status: 404 });
      table = vipLevels;
      before = vip[0];
    } else if (type === 'strongbox') {
      const box = await db.select().from(strongBoxes).where(eq(strongBoxes.id, id)).limit(1);
      if (!box[0]) return NextResponse.json({ error: 'Strong Box not found' }, { status: 404 });
      table = strongBoxes;
      before = box[0];
    } else {
      const promo = await db.select().from(promotions).where(eq(promotions.id, id)).limit(1);
      if (!promo[0]) return NextResponse.json({ error: 'Promotion not found' }, { status: 404 });
      table = promotions;
      before = promo[0];
    }

    const updates: Record<string, any> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (config !== undefined) updates.config = typeof config === 'string' ? config : JSON.stringify(config);
    if (typeof status === 'boolean') updates.status = status;

    await db.update(table).set(updates).where(eq(table.id || table.level, id));

    // Log admin action
    await db.insert(adminActions).values({
      id: crypto.randomUUID(),
      adminId: 'admin-current',
      action: `${type || 'promotion'}.config.update`,
      targetType: type || 'promotion',
      targetId: id,
      before,
      after: { ...before, ...updates },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: Math.floor(Date.now() / 1000),
    });

    const updated = await db.select().from(table).where(eq(table.id || table.level, id)).limit(1);
    return NextResponse.json({ [type || 'promotion']: updated[0] });
  } catch (error) {
    console.error('Admin promotion update error:', error);
    return NextResponse.json({ error: 'Failed to update promotion' }, { status: 500 });
  }
}