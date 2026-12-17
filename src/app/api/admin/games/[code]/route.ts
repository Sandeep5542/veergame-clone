/* Admin Game Config Update API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { games, adminActions } from '@/db/schema';
import { eq } from 'drizzle-orm';

const VALID_STATUSES = ['active', 'maintenance', 'disabled'];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const { code } = await params;
    const body = await request.json();
    const { config, status, minBet, maxBet } = body;

    const game = await db.select().from(games).where(eq(games.code, code)).limit(1);
    if (!game[0]) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }

    const before = { ...game[0] };
    const updates: Record<string, any> = { updatedAt: Math.floor(Date.now() / 1000) };

    if (config !== undefined) {
      updates.config = typeof config === 'string' ? config : JSON.stringify(config);
    }
    if (status && VALID_STATUSES.includes(status)) {
      updates.status = status;
    }
    if (typeof minBet === 'number' && minBet > 0) {
      updates.minBet = minBet;
    }
    if (typeof maxBet === 'number' && maxBet > 0) {
      updates.maxBet = maxBet;
    }

    await db.update(games).set(updates).where(eq(games.code, code));

    // Log admin action
    await db.insert(adminActions).values({
      id: crypto.randomUUID(),
      adminId: 'admin-current',
      action: 'game.config.update',
      targetType: 'game',
      targetId: game[0].id,
      before,
      after: { ...before, ...updates },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: Math.floor(Date.now() / 1000),
    });

    const updated = await db.select().from(games).where(eq(games.code, code)).limit(1);
    return NextResponse.json({ game: updated[0] });
  } catch (error) {
    console.error('Admin game update error:', error);
    return NextResponse.json({ error: 'Failed to update game' }, { status: 500 });
  }
}