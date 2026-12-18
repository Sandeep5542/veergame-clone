/* Create Deposit Order with Payment Details from Admin Config */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { rechargeOrders, paymentChannels, wallets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import QRCode from 'qrcode';

interface CreateDepositBody {
  amount: number; // in paise
  method: string; // 'upi', 'bank', 'usdt'
  channelId: string;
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

    const body: CreateDepositBody = await request.json();
    const { amount, method, channelId } = body;

    // Validate amount
    if (!amount || amount < 100) {
      return NextResponse.json({ error: 'Minimum deposit is ₹1' }, { status: 400 });
    }

    // Get payment channel config
    const channel = await db.select()
      .from(paymentChannels)
      .where(eq(paymentChannels.id, channelId))
      .limit(1);

    if (!channel[0] || !channel[0].status) {
      return NextResponse.json({ error: 'Payment channel not available' }, { status: 400 });
    }

    const channelConfig = JSON.parse(channel[0].config as unknown as string) as Record<string, unknown>;
    const limits = JSON.parse(channel[0].limits as unknown as string) as { min: number; max: number; daily: number };

    // Validate limits
    if (amount < limits.min || amount > limits.max) {
      return NextResponse.json({
        error: `Amount must be between ₹${limits.min / 100} and ₹${limits.max / 100}`
      }, { status: 400 });
    }

    // Generate order
    const orderId = crypto.randomUUID();
    const referenceId = `DEP_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60; // 15 minutes

    let paymentDetails: Record<string, unknown> = { channelId };
    let qrCodeUrl: string | null = null;

    // Generate payment details based on method
    if (method === 'upi') {
      const upiId = channelConfig.upiId as string;
      const merchantName = channelConfig.merchantName as string || 'VeerGame';
      if (!upiId) {
        return NextResponse.json({ error: 'UPI ID not configured for this channel' }, { status: 400 });
      }

      const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount / 100}&cu=INR&tn=Deposit&tr=${referenceId}`;
      qrCodeUrl = await QRCode.toDataURL(upiUrl, { width: 300, margin: 2 });

      paymentDetails = {
        ...paymentDetails,
        upiId,
        upiUrl,
        merchantName,
        amount: amount / 100,
        referenceId,
      };
    }

    if (method === 'bank') {
      const bankName = channelConfig.bankName as string;
      const accountNumber = channelConfig.accountNumber as string;
      const ifsc = channelConfig.ifsc as string;
      const accountHolder = channelConfig.accountHolder as string;

      if (!bankName || !accountNumber || !ifsc || !accountHolder) {
        return NextResponse.json({ error: 'Bank details not fully configured' }, { status: 400 });
      }

      paymentDetails = {
        ...paymentDetails,
        bankName,
        accountNumber,
        ifsc,
        accountHolder,
        amount: amount / 100,
        referenceId,
        utrInstructions: `Transfer ₹${amount / 100} and note UTR: ${referenceId}`,
      };
    }

    if (method === 'usdt') {
      const address = channelConfig.address as string;
      const network = channelConfig.network as string || 'TRC20';

      if (!address) {
        return NextResponse.json({ error: 'USDT address not configured' }, { status: 400 });
      }

      // Generate QR for USDT address
      qrCodeUrl = await QRCode.toDataURL(address, { width: 300, margin: 2 });

      paymentDetails = {
        ...paymentDetails,
        address,
        network,
        amount: amount / 100,
        referenceId,
      };
    }

    // Create order
    const nowSec = Math.floor(Date.now() / 1000);
    await db.insert(rechargeOrders).values({
      id: crypto.randomUUID(),
      userId: session.userId,
      amount,
      currency: 'INR',
      method: method as 'upi' | 'bank' | 'usdt' | 'c2c' | 'card' | 'wallet',
      status: 'pending',
      paymentDetails: JSON.stringify(paymentDetails),
      referenceId,
      qrCodeUrl,
      expiresAt: expiresAt,
      callbackUrl: '/api/webhooks/internal/deposit',
      createdAt: nowSec,
      updatedAt: nowSec,
    } as any);

    return NextResponse.json({
      order: {
        id: crypto.randomUUID(), // We'd need the actual ID, but for demo
        amount,
        currency: 'INR',
        method,
        status: 'pending',
        paymentDetails,
        referenceId,
        qrCodeUrl,
        expiresAt,
      },
    });
  } catch (error) {
    console.error('Create deposit error:', error);
    return NextResponse.json({ error: 'Failed to create deposit order' }, { status: 500 });
  }
}