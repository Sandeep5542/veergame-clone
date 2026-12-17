/* Admin KYC Appeals API - List, Review */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { kycAppeals, users, rechargeOrders, withdrawOrders } from '@/db/schema';
import { eq, and, desc, sql, count } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const status = searchParams.get('status') || '';
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status) conditions.push(eq(kycAppeals.status, status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db.select({ total: count() }).from(kycAppeals).where(whereClause);

    const appeals = await db.select({
      id: kycAppeals.id,
      userId: kycAppeals.userId,
      type: kycAppeals.type,
      orderId: kycAppeals.orderId,
      evidenceImages: kycAppeals.evidenceImages,
      status: kycAppeals.status,
      adminNote: kycAppeals.adminNote,
      reviewedAt: kycAppeals.reviewedAt,
      createdAt: kycAppeals.createdAt,
      user: {
        phone: users.phone,
        vipLevel: users.vipLevel,
        kycStatus: users.kycStatus,
      },
      order: {
        amount: sql`CASE
          WHEN ${kycAppeals.type} = 'recharge' THEN (SELECT amount FROM recharge_orders WHERE id = ${kycAppeals.orderId})
          ELSE (SELECT actual_amount FROM withdraw_orders WHERE id = ${kycAppeals.orderId})
        END`,
        method: sql`CASE
          WHEN ${kycAppeals.type} = 'recharge' THEN (SELECT method FROM recharge_orders WHERE id = ${kycAppeals.orderId})
          ELSE (SELECT method FROM withdraw_orders WHERE id = ${kycAppeals.orderId})
        END`,
      },
    })
    .from(kycAppeals)
    .leftJoin(users, eq(users.id, kycAppeals.userId))
    .where(whereClause)
    .orderBy(desc(kycAppeals.createdAt))
    .limit(limit)
    .offset(offset);

    return NextResponse.json({
      data: appeals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin KYC appeals list error:', error);
    return NextResponse.json({ error: 'Failed to fetch KYC appeals' }, { status: 500 });
  }
}