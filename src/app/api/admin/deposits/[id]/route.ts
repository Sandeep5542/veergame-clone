/* Admin Deposit Approve/Reject API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { rechargeOrders, users, wallets, transactions, adminActions } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

interface DepositActionBody {
  action: 'approve' | 'reject';
  note?: string;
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
    const body: DepositActionBody = await request.json();
    const { action, note } = body;

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const order = await db.select().from(rechargeOrders).where(eq(rechargeOrders.id, id)).limit(1);
    if (!order[0]) {
      return NextResponse.json({ error: 'Deposit order not found' }, { status: 404 });
    }

    if (!['pending', 'paid'].includes(order[0].status)) {
      return NextResponse.json({ error: 'Order already processed' }, { status: 400 });
    }

    const before = { ...order[0] };
    const now = Math.floor(Date.now() / 1000);

    if (action === 'approve') {
      await db.update(rechargeOrders)
        .set({
          status: 'confirmed',
          confirmedAt: now,
          confirmedBy: 'admin-current',
          adminNote: note || null,
          updatedAt: now,
        })
        .where(eq(rechargeOrders.id, id));

      const amount = order[0].amount;
      const currency = order[0].currency;

      await db.update(wallets)
        .set({
          [`${currency.toLowerCase()}Balance`]: sql`${wallets[currency === 'INR' ? 'inrBalance' : currency === 'USDT' ? 'usdtBalance' : 'arbBalance']} + ${amount}`,
          updatedAt: now,
        })
        .where(eq(wallets.userId, order[0].userId));

      await db.insert(transactions).values({
        id: crypto.randomUUID(),
        userId: order[0].userId,
        type: 'recharge',
        status: 'success',
        amount,
        currency,
        balanceAfter: sql`(SELECT ${currency === 'INR' ? 'inrBalance' : currency === 'USDT' ? 'usdtBalance' : 'arbBalance'} FROM wallets WHERE user_id = ${order[0].userId})`,
        referenceId: id,
        referenceType: 'recharge_order',
        method: order[0].method,
        utr: order[0].utr,
        remark: note || 'Admin approved deposit',
        metadata: { adminApproved: true },
        createdAt: now,
        completedAt: now,
      });

    } else {
      await db.update(rechargeOrders)
        .set({
          status: 'rejected',
          adminNote: note || 'Rejected by admin',
          updatedAt: now,
        })
        .where(eq(rechargeOrders.id, id));

      await db.insert(transactions).values({
        id: crypto.randomUUID(),
        userId: order[0].userId,
        type: 'recharge',
        status: 'failed',
        amount: 0,
        currency: order[0].currency,
        balanceAfter: sql`(SELECT ${order[0].currency === 'INR' ? 'inrBalance' : order[0].currency === 'USDT' ? 'usdtBalance' : 'arbBalance'} FROM wallets WHERE user_id = ${order[0].userId})`,
        referenceId: id,
        referenceType: 'recharge_order',
        method: order[0].method,
        utr: order[0].utr,
        remark: note || 'Admin rejected deposit',
        metadata: { adminRejected: true },
        createdAt: now,
        completedAt: now,
      });
    }

    await db.insert(adminActions).values({
      adminId: 'admin-current',
      action: `deposit.${action}`,
      targetType: 'recharge_order',
      targetId: id,
      before,
      after: { ...before, status: action === 'approve' ? 'confirmed' : 'rejected', adminNote: note },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: now,
    });

    const updated = await db.select().from(rechargeOrders).where(eq(rechargeOrders.id, id)).limit(1);
    return NextResponse.json({ order: updated[0] });
  } catch (error) {
    console.error('Admin deposit action error:', error);
    return NextResponse.json({ error: 'Failed to process deposit' }, { status: 500 });
  }
}