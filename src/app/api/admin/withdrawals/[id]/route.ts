/* Admin Withdrawal Approve/Reject API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { withdrawOrders, users, wallets, transactions, adminActions } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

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
    const { action, note } = body; // action: 'approve' | 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const order = await db.select().from(withdrawOrders).where(eq(withdrawOrders.id, id)).limit(1);
    if (!order[0]) {
      return NextResponse.json({ error: 'Withdrawal order not found' }, { status: 404 });
    }

    if (!['pending', 'pending_review'].includes(order[0].status)) {
      return NextResponse.json({ error: 'Order already processed' }, { status: 400 });
    }

    const before = { ...order[0] };
    const now = Math.floor(Date.now() / 1000);
    const currency = order[0].currency;

    if (action === 'approve') {
      // Update order status
      await db.update(withdrawOrders)
        .set({
          status: 'approved',
          reviewedAt: now,
          reviewedBy: 'admin-current',
          adminNote: note || null,
          updatedAt: now,
        })
        .where(eq(withdrawOrders.id, id));

      // For crypto (USDT/ARB), we can auto-process
      // For fiat (INR), it goes to processing queue
      const isCrypto = ['USDT', 'ARB'].includes(currency);
      const nextStatus = isCrypto ? 'processing' : 'approved';

      if (isCrypto) {
        await db.update(withdrawOrders)
          .set({ status: 'processing', updatedAt: now })
          .where(eq(withdrawOrders.id, id));
      }

      // Create transaction record (pending for now)
      await db.insert(transactions).values({
        id: crypto.randomUUID(),
        userId: order[0].userId,
        type: 'withdraw',
        status: 'pending',
        amount: -order[0].actualAmount,
        currency,
        balanceAfter: sql`(SELECT ${currency === 'INR' ? 'inrBalance' : currency === 'USDT' ? 'usdtBalance' : 'arbBalance'} FROM wallets WHERE user_id = ${order[0].userId})`,
        referenceId: id,
        referenceType: 'withdraw_order',
        method: order[0].method,
        remark: note || 'Admin approved withdrawal',
        metadata: { adminApproved: true, isCrypto },
        createdAt: now,
      });

    } else {
      // Reject
      await db.update(withdrawOrders)
        .set({
          status: 'rejected',
          adminNote: note || 'Rejected by admin',
          updatedAt: now,
        })
        .where(eq(withdrawOrders.id, id));

      await db.insert(transactions).values({
        id: crypto.randomUUID(),
        userId: order[0].userId,
        type: 'withdraw',
        status: 'failed',
        amount: 0,
        currency,
        balanceAfter: sql`(SELECT ${currency === 'INR' ? 'inrBalance' : currency === 'USDT' ? 'usdtBalance' : 'arbBalance'} FROM wallets WHERE user_id = ${order[0].userId})`,
        referenceId: id,
        referenceType: 'withdraw_order',
        method: order[0].method,
        remark: note || 'Admin rejected withdrawal',
        metadata: { adminRejected: true },
        createdAt: now,
        completedAt: now,
      });
    }

    // Log admin action
    await db.insert(adminActions).values({
      adminId: 'admin-current',
      action: `withdrawal.${action}`,
      targetType: 'withdraw_order',
      targetId: id,
      before,
      after: { ...before, status: action === 'approve' ? 'approved' : 'rejected', adminNote: note },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: now,
    });

    const updated = await db.select().from(withdrawOrders).where(eq(withdrawOrders.id, id)).limit(1);
    return NextResponse.json({ order: updated[0] });
  } catch (error) {
    console.error('Admin withdrawal action error:', error);
    return NextResponse.json({ error: 'Failed to process withdrawal' }, { status: 500 });
  }
}