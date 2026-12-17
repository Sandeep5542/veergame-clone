/* Admin KYC Appeal Review API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { kycAppeals, users, rechargeOrders, withdrawOrders, wallets, transactions, adminActions } from '@/db/schema';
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

    const appeal = await db.select().from(kycAppeals).where(eq(kycAppeals.id, id)).limit(1);
    if (!appeal[0]) {
      return NextResponse.json({ error: 'KYC appeal not found' }, { status: 404 });
    }

    if (appeal[0].status !== 'pending') {
      return NextResponse.json({ error: 'Appeal already reviewed' }, { status: 400 });
    }

    const before = { ...appeal[0] };
    const now = Math.floor(Date.now() / 1000);
    const isRecharge = appeal[0].type === 'recharge';

    if (action === 'approve') {
      // Update appeal status
      await db.update(kycAppeals)
        .set({
          status: 'approved',
          reviewedAt: now,
          reviewedBy: 'admin-current',
          adminNote: note || null,
          updatedAt: now,
        })
        .where(eq(kycAppeals.id, id));

      // If it's a recharge appeal, approve the deposit
      if (isRecharge) {
        const order = await db.select().from(rechargeOrders).where(eq(rechargeOrders.id, appeal[0].orderId)).limit(1);
        if (order[0] && order[0].status === 'pending') {
          await db.update(rechargeOrders)
            .set({ status: 'confirmed', confirmedAt: now, adminNote: 'KYC appeal approved', updatedAt: now })
            .where(eq(rechargeOrders.id, appeal[0].orderId));

          // Credit wallet
          const amount = order[0].amount;
          const currency = order[0].currency;

          await db.update(wallets)
            .set({
              [`${currency.toLowerCase()}Balance`]: sql`${wallets[currency === 'INR' ? 'inrBalance' : currency === 'USDT' ? 'usdtBalance' : 'arbBalance']} + ${amount}`,
              updatedAt: now,
            })
            .where(eq(wallets.userId, order[0].userId));

          // Transaction record
          await db.insert(transactions).values({
            id: crypto.randomUUID(),
            userId: order[0].userId,
            type: 'recharge',
            status: 'success',
            amount,
            currency,
            balanceAfter: sql`(SELECT ${currency === 'INR' ? 'inrBalance' : currency === 'USDT' ? 'usdtBalance' : 'arbBalance'} FROM wallets WHERE user_id = ${order[0].userId})`,
            referenceId: order[0].id,
            referenceType: 'recharge_order',
            method: order[0].method,
            remark: 'KYC appeal approved - deposit confirmed',
            metadata: { kycAppealApproved: true },
            createdAt: now,
            completedAt: now,
          });
        }
      } else {
        // Withdrawal appeal - approve the withdrawal
        const order = await db.select().from(withdrawOrders).where(eq(withdrawOrders.id, appeal[0].orderId)).limit(1);
        if (order[0] && order[0].status === 'pending') {
          await db.update(withdrawOrders)
            .set({ status: 'approved', reviewedAt: now, adminNote: 'KYC appeal approved', updatedAt: now })
            .where(eq(withdrawOrders.id, appeal[0].orderId));

          await db.insert(transactions).values({
            id: crypto.randomUUID(),
            userId: order[0].userId,
            type: 'withdraw',
            status: 'pending',
            amount: -order[0].actualAmount,
            currency: order[0].currency,
            balanceAfter: sql`(SELECT ${order[0].currency === 'INR' ? 'inrBalance' : order[0].currency === 'USDT' ? 'usdtBalance' : 'arbBalance'} FROM wallets WHERE user_id = ${order[0].userId})`,
            referenceId: order[0].id,
            referenceType: 'withdraw_order',
            method: order[0].method,
            remark: 'KYC appeal approved - withdrawal approved',
            metadata: { kycAppealApproved: true },
            createdAt: now,
          });
        }
      }
    } else {
      // Reject
      await db.update(kycAppeals)
        .set({
          status: 'rejected',
          reviewedAt: now,
          reviewedBy: 'admin-current',
          adminNote: note || 'Rejected by admin',
          updatedAt: now,
        })
        .where(eq(kycAppeals.id, id));

      // If recharge, mark as failed
      if (isRecharge) {
        await db.update(rechargeOrders)
          .set({ status: 'rejected', adminNote: 'KYC appeal rejected', updatedAt: now })
          .where(eq(rechargeOrders.id, appeal[0].orderId));

        await db.insert(transactions).values({
          id: crypto.randomUUID(),
          userId: appeal[0].userId,
          type: 'recharge',
          status: 'failed',
          amount: 0,
          currency: 'INR',
          balanceAfter: sql`(SELECT inrBalance FROM wallets WHERE user_id = ${appeal[0].userId})`,
          referenceId: appeal[0].orderId,
          referenceType: 'recharge_order',
          remark: 'KYC appeal rejected - deposit rejected',
          metadata: { kycAppealRejected: true },
          createdAt: now,
          completedAt: now,
        });
      }
    }

    // Log admin action
    await db.insert(adminActions).values({
      id: crypto.randomUUID(),
      adminId: 'admin-current',
      action: `kyc.${action}`,
      targetType: 'kyc_appeal',
      targetId: id,
      before,
      after: { ...before, status: action === 'approve' ? 'approved' : 'rejected', adminNote: note },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: now,
    });

    const updated = await db.select().from(kycAppeals).where(eq(kycAppeals.id, id)).limit(1);
    return NextResponse.json({ appeal: updated[0] });
  } catch (error) {
    console.error('Admin KYC review error:', error);
    return NextResponse.json({ error: 'Failed to review KYC appeal' }, { status: 500 });
  }
}