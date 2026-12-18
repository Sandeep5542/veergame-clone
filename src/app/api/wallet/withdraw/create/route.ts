/* Create Withdrawal Order with Account Details from User Config */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { withdrawOrders, paymentChannels, bankAccounts, upiAccounts, usdtAddresses } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface CreateWithdrawBody {
  amount: number; // in paise
  method: string; // 'upi', 'bank', 'usdt'
  channelId: string;
  accountId: string;
}

export async function POST(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    // Get user session
    const sessionCookie = request.cookies.get('session');
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { verifySession } = await import('@/lib/auth');
    const session = await verifySession(sessionCookie.value);
    if (!session) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const body: CreateWithdrawBody = await request.json();
    const { amount, method, channelId, accountId } = body;

    // Validate amount
    if (!amount || amount < 100) {
      return NextResponse.json({ error: 'Minimum withdrawal is ₹1' }, { status: 400 });
    }

    // Get payment channel config
    const channel = await db.select()
      .from(paymentChannels)
      .where(eq(paymentChannels.id, channelId))
      .limit(1);

    if (!channel[0] || !channel[0].status) {
      return NextResponse.json({ error: 'Payment channel not available' }, { status: 400 });
    }

    const limits = JSON.parse(channel[0].limits as unknown as string) as { min: number; max: number; daily: number };

    // Validate limits
    if (amount < limits.min || amount > limits.max) {
      return NextResponse.json({
        error: `Amount must be between ₹${limits.min / 100} and ₹${limits.max / 100}`
      }, { status: 400 });
    }

    // Get user account details
    let accountDetails: Record<string, unknown> = { accountId };

    if (method === 'bank') {
      const account = await db.select()
        .from(bankAccounts)
        .where(eq(bankAccounts.id, accountId))
        .limit(1);

      if (!account[0]) {
        return NextResponse.json({ error: 'Bank account not found' }, { status: 400 });
      }
      if (!account[0].verified) {
        return NextResponse.json({ error: 'Bank account not verified' }, { status: 400 });
      }

      accountDetails = {
        ...accountDetails,
        bankName: account[0].bankName,
        accountNumber: account[0].accountNumber,
        ifsc: account[0].ifsc,
        accountHolder: account[0].accountHolder,
      };
    }

    if (method === 'upi') {
      const account = await db.select()
        .from(upiAccounts)
        .where(eq(upiAccounts.id, accountId))
        .limit(1);

      if (!account[0]) {
        return NextResponse.json({ error: 'UPI account not found' }, { status: 400 });
      }
      if (!account[0].verified) {
        return NextResponse.json({ error: 'UPI account not verified' }, { status: 400 });
      }

      accountDetails = {
        ...accountDetails,
        upiId: account[0].upiId,
      };
    }

    if (method === 'usdt') {
      const account = await db.select()
        .from(usdtAddresses)
        .where(eq(usdtAddresses.id, accountId))
        .limit(1);

      if (!account[0]) {
        return NextResponse.json({ error: 'USDT address not found' }, { status: 400 });
      }
      if (!account[0].verified) {
        return NextResponse.json({ error: 'USDT address not verified' }, { status: 400 });
      }

      accountDetails = {
        ...accountDetails,
        address: account[0].address,
        network: account[0].network,
      };
    }

    // Calculate fee (example: 1% fee, minimum ₹5)
    const fee = Math.max(Math.floor(amount * 0.01), 500); // 1% or ₹5 minimum
    const actualAmount = amount - fee;

    // Generate order
    const orderId = crypto.randomUUID();
    const referenceId = `WDR_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const nowSec = Math.floor(Date.now() / 1000);
    const expiresAtSec = nowSec + 24 * 60 * 60; // 24 hours

    // Create order
    await db.insert(withdrawOrders).values({
      id: orderId,
      userId: session.userId,
      amount,
      currency: 'INR',
      method: method as 'bank' | 'upi' | 'usdt' | 'c2c',
      status: 'pending',
      accountDetails: JSON.stringify(accountDetails),
      fee,
      actualAmount,
      referenceId,
      createdAt: nowSec,
      updatedAt: nowSec,
    } as any);

    // Also create a transaction record
    const { transactions } = await import('@/db/schema');
    await db.insert(transactions).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      type: 'withdraw' as any,
      status: 'pending' as any,
      amount: -amount,
      currency: 'INR',
      balanceAfter: 0, // Will be updated when processed
      referenceId,
      referenceType: 'withdraw_order',
      method: method as any,
      remark: `Withdrawal via ${channel[0].name}`,
      metadata: JSON.stringify({ orderId, channelId }),
      createdAt: nowSec,
    } as any);

    return NextResponse.json({
      order: {
        id: orderId,
        amount,
        currency: 'INR',
        method,
        status: 'pending',
        accountDetails,
        fee,
        actualAmount,
        referenceId,
        expiresAt: expiresAtSec,
      },
    });
  } catch (error) {
    console.error('Create withdrawal error:', error);
    return NextResponse.json({ error: 'Failed to create withdrawal order' }, { status: 500 });
  }
}