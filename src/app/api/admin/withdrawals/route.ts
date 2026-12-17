/* Admin Withdrawals API - List, Approve/Reject */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { withdrawOrders, users, wallets, transactions, adminActions } from '@/db/schema';
import { eq, and, desc, sql, count, gte } from 'drizzle-orm';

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
    const currency = searchParams.get('currency') || '';
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status) conditions.push(eq(withdrawOrders.status, status));
    if (currency) conditions.push(eq(withdrawOrders.currency, currency));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db.select({ total: count() }).from(withdrawOrders).where(whereClause);

    const withdrawals = await db.select({
      id: withdrawOrders.id,
      userId: withdrawOrders.userId,
      amount: withdrawOrders.amount,
      currency: withdrawOrders.currency,
      method: withdrawOrders.method,
      status: withdrawOrders.status,
      accountDetails: withdrawOrders.accountDetails,
      fee: withdrawOrders.fee,
      actualAmount: withdrawOrders.actualAmount,
      utr: withdrawOrders.utr,
      txHash: withdrawOrders.txHash,
      reviewedAt: withdrawOrders.reviewedAt,
      adminNote: withdrawOrders.adminNote,
      processedAt: withdrawOrders.processedAt,
      createdAt: withdrawOrders.createdAt,
      user: {
        phone: users.phone,
        vipLevel: users.vipLevel,
        kycStatus: users.kycStatus,
        status: users.status,
      },
    })
    .from(withdrawOrders)
    .leftJoin(users, eq(users.id, withdrawOrders.userId))
    .where(whereClause)
    .orderBy(desc(withdrawOrders.createdAt))
    .limit(limit)
    .offset(offset);

    return NextResponse.json({
      data: withdrawals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin withdrawals list error:', error);
    return NextResponse.json({ error: 'Failed to fetch withdrawals' }, { status: 500 });
  }
}