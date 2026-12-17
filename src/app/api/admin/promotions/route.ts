/* Admin Promotions API - List, Configure */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { promotions, commissionRecords, vipLevels, vipRecords, strongBoxes } from '@/db/schema';
import { eq, desc, sql, count, sum, gte } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const now = Math.floor(Date.now() / 1000);
    const todayStart = now - (now % 86400);

    // Get all promotions with stats
    const promoList = await db.select({
      id: promotions.id,
      type: promotions.type,
      name: promotions.name,
      config: promotions.config,
      status: promotions.status,
      startAt: promotions.startAt,
      endAt: promotions.endAt,
      createdAt: promotions.createdAt,
      updatedAt: promotions.updatedAt,
      stats: sql`(
        SELECT json_object(
          'participants', COALESCE(COUNT(DISTINCT cr.from_user_id), 0),
          'totalPaid', COALESCE(SUM(cr.amount), 0),
          'todayPaid', COALESCE(SUM(CASE WHEN cr.created_at >= ${todayStart} THEN cr.amount END), 0)
        )
        FROM commission_records cr
        WHERE cr.created_at >= ${todayStart}
      )`,
    })
    .from(promotions)
    .orderBy(desc(promotions.createdAt));

    // Get VIP levels
    const vipLevelList = await db.select().from(vipLevels).orderBy(vipLevels.level);

    // Get Strong Box products
    const strongBoxList = await db.select({
      id: strongBoxes.id,
      name: sql`'Strong Box'`,
      principal: strongBoxes.principal,
      interestRate: strongBoxes.interestRate,
      status: strongBoxes.status,
      startAt: strongBoxes.startAt,
      matureAt: strongBoxes.matureAt,
      autoRenew: strongBoxes.autoRenew,
      totalInterestPaid: strongBoxes.totalInterestPaid,
      participants: sql`(SELECT COUNT(*) FROM strong_boxes WHERE id = ${strongBoxes.id})`,
    })
    .from(strongBoxes)
    .orderBy(strongBoxes.createdAt);

    return NextResponse.json({
      promotions: promoList,
      vipLevels: vipLevelList,
      strongBoxes: strongBoxList,
    });
  } catch (error) {
    console.error('Admin promotions list error:', error);
    return NextResponse.json({ error: 'Failed to fetch promotions' }, { status: 500 });
  }
}