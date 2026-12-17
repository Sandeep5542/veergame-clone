/* Admin Deposits API - List, Approve/Reject */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { rechargeOrders, users, wallets, transactions, adminActions } from '@/db/schema';
import { eq, and, or, desc, sql, count, gte } from 'drizzle-orm';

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
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status) {
      conditions.push(eq(rechargeOrders.status, status));
    }
    if (startDate) {
      conditions.push(gte(rechargeOrders.createdAt, Math.floor(new Date(startDate).getTime() / 1000)));
    }
    if (endDate) {
      conditions.push(sql`${rechargeOrders.createdAt} <= ${Math.floor(new Date(endDate).getTime() / 1000)}`);
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db.select({ total: count() }).from(rechargeOrders).where(whereClause);

    const deposits = await db.select({
      id: rechargeOrders.id,
      userId: rechargeOrders.userId,
      amount: rechargeOrders.amount,
      currency: rechargeOrders.currency,
      method: rechargeOrders.method,
      status: rechargeOrders.status,
      paymentDetails: rechargeOrders.paymentDetails,
      referenceId: rechargeOrders.referenceId,
      utr: rechargeOrders.utr,
      qrCodeUrl: rechargeOrders.qrCodeUrl,
      expiresAt: rechargeOrders.expiresAt,
      confirmedAt: rechargeOrders.confirmedAt,
      adminNote: rechargeOrders.adminNote,
      createdAt: rechargeOrders.createdAt,
      user: {
        phone: users.phone,
        nickname: users.inviteCode, // Using inviteCode as placeholder
        vipLevel: users.vipLevel,
        status: users.status,
      },
    })
    .from(rechargeOrders)
    .leftJoin(users, eq(users.id, rechargeOrders.userId))
    .where(whereClause)
    .orderBy(desc(rechargeOrders.createdAt))
    .limit(limit)
    .offset(offset);

    return NextResponse.json({
      data: deposits,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin deposits list error:', error);
    return NextResponse.json({ error: 'Failed to fetch deposits' }, { status: 500 });
  }
}