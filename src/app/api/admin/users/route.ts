/* Admin Users API - List, Search, Ban/Unban */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users, wallets, transactions, rechargeOrders, withdrawOrders, bets, adminUsers } from '@/db/schema';
import { eq, and, or, ilike, desc, sql, count, gte } from 'drizzle-orm';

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
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions = [];
    if (search) {
      conditions.push(or(
        ilike(users.phone, `%${search}%`),
        ilike(users.email, `%${search}%`),
        ilike(users.inviteCode, `%${search}%`),
        ilike(users.id, `%${search}%`)
      ));
    }
    if (status) {
      conditions.push(eq(users.status, status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [{ total }] = await db.select({ total: count() }).from(users).where(whereClause);

    // Get users with wallet info
    const userList = await db.select({
      id: users.id,
      phone: users.phone,
      email: users.email,
      inviteCode: users.inviteCode,
      parentId: users.parentId,
      vipLevel: users.vipLevel,
      vipExp: users.vipExp,
      status: users.status,
      kycStatus: users.kycStatus,
      lastLoginAt: users.lastLoginAt,
      lastLoginIp: users.lastLoginIp,
      createdAt: users.createdAt,
      wallet: {
        inrBalance: wallets.inrBalance,
        usdtBalance: wallets.usdtBalance,
        arbBalance: wallets.arbBalance,
      },
      totalDeposits: sql`(SELECT COALESCE(SUM(amount), 0) FROM recharge_orders WHERE user_id = ${users.id} AND status IN ('confirmed', 'paid'))`,
      totalWithdrawals: sql`(SELECT COALESCE(SUM(actual_amount), 0) FROM withdraw_orders WHERE user_id = ${users.id} AND status IN ('completed', 'approved'))`,
      totalBets: sql`(SELECT COUNT(*) FROM bets WHERE user_id = ${users.id})`,
    })
    .from(users)
    .leftJoin(wallets, eq(wallets.userId, users.id))
    .where(whereClause)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .offset(offset);

    return NextResponse.json({
      data: userList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Admin users list error:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}