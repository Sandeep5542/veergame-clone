/* Admin User Detail & Update API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users, wallets, transactions, rechargeOrders, withdrawOrders, bets, commissionRecords, adminActions } from '@/db/schema';
import { eq, desc, and, count, sum, sql } from 'drizzle-orm';

export async function GET(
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

    const user = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user[0]) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const wallet = await db.select().from(wallets).where(eq(wallets.userId, id)).limit(1);

    // Get recent transactions
    const recentTransactions = await db.select()
      .from(transactions)
      .where(eq(transactions.userId, id))
      .orderBy(desc(transactions.createdAt))
      .limit(20);

    // Get recent deposits
    const recentDeposits = await db.select()
      .from(rechargeOrders)
      .where(eq(rechargeOrders.userId, id))
      .orderBy(desc(rechargeOrders.createdAt))
      .limit(10);

    // Get recent withdrawals
    const recentWithdrawals = await db.select()
      .from(withdrawOrders)
      .where(eq(withdrawOrders.userId, id))
      .orderBy(desc(withdrawOrders.createdAt))
      .limit(10);

    // Get recent bets
    const recentBets = await db.select()
      .from(bets)
      .where(eq(bets.userId, id))
      .orderBy(desc(bets.createdAt))
      .limit(10);

    // Get commission summary
    const commissionSummary = await db.select({
      total: sql`COALESCE(SUM(amount), 0)`,
      today: sql`COALESCE(SUM(CASE WHEN created_at >= ${Math.floor(Date.now()/1000) - 86400} THEN amount END), 0)`,
    })
    .from(commissionRecords)
    .where(eq(commissionRecords.userId, id));

    return NextResponse.json({
      user: user[0],
      wallet: wallet[0] || null,
      recentTransactions,
      recentDeposits,
      recentWithdrawals,
      recentBets,
      commissionSummary: commissionSummary[0],
    });
  } catch (error) {
    console.error('Admin user detail error:', error);
    return NextResponse.json({ error: 'Failed to fetch user detail' }, { status: 500 });
  }
}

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
    const { status, vipLevel, note } = body;

    // Get current user for audit log
    const currentUser = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!currentUser[0]) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const before = { ...currentUser[0] };
    const updates: Record<string, any> = { updatedAt: Math.floor(Date.now() / 1000) };

    if (status && ['active', 'banned', 'pending_kyc', 'frozen'].includes(status)) {
      updates.status = status;
    }
    if (typeof vipLevel === 'number' && vipLevel >= 0 && vipLevel <= 10) {
      updates.vipLevel = vipLevel;
    }

    await db.update(users).set(updates).where(eq(users.id, id));

    // Log admin action
    await db.insert(adminActions).values({
      id: crypto.randomUUID(),
      adminId: 'admin-current', // Would come from auth
      action: 'user.update',
      targetType: 'user',
      targetId: id,
      before,
      after: { ...before, ...updates },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: Math.floor(Date.now() / 1000),
    });

    // If banning, also freeze wallet
    if (status === 'banned') {
      await db.update(wallets)
        .set({
          frozenInr: sql`${wallets.inrBalance} + ${wallets.frozenInr}`,
          frozenUsdt: sql`${wallets.usdtBalance} + ${wallets.frozenUsdt}`,
          frozenArb: sql`${wallets.arbBalance} + ${wallets.frozenArb}`,
          inrBalance: 0,
          usdtBalance: 0,
          arbBalance: 0,
          updatedAt: Math.floor(Date.now() / 1000),
        })
        .where(eq(wallets.userId, id));
    }

    const updated = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return NextResponse.json({ user: updated[0] });
  } catch (error) {
    console.error('Admin user update error:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}