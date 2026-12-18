/* User Accounts API - List and Add Bank/UPI/USDT Accounts */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { bankAccounts, upiAccounts, usdtAddresses } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getSession } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all user accounts
    const [banks, upis, usdts] = await Promise.all([
      db.select().from(bankAccounts).where(eq(bankAccounts.userId, session.userId)),
      db.select().from(upiAccounts).where(eq(upiAccounts.userId, session.userId)),
      db.select().from(usdtAddresses).where(eq(usdtAddresses.userId, session.userId)),
    ]);

    const accounts = [
      ...banks.map(b => ({
        id: b.id,
        type: 'bank' as const,
        bankName: b.bankName,
        accountNumber: b.accountNumber,
        ifsc: b.ifsc,
        accountHolder: b.accountHolder,
        isDefault: b.isDefault,
        verified: b.verified,
        verifiedAt: b.verifiedAt,
      })),
      ...upis.map(u => ({
        id: u.id,
        type: 'upi' as const,
        upiId: u.upiId,
        isDefault: u.isDefault,
        verified: u.verified,
        verifiedAt: u.verifiedAt,
      })),
      ...usdts.map(u => ({
        id: u.id,
        type: 'usdt' as const,
        address: u.address,
        network: u.network,
        isDefault: u.isDefault,
        verified: u.verified,
        verifiedAt: u.verifiedAt,
      })),
    ];

    return NextResponse.json({ accounts });
  } catch (error) {
    console.error('Get user accounts error:', error);
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, ...data } = body;
    const now = Math.floor(Date.now() / 1000);

    if (type === 'bank') {
      const { bankName, accountNumber, ifsc, accountHolder, isDefault } = data;

      if (!bankName || !accountNumber || !ifsc || !accountHolder) {
        return NextResponse.json({ error: 'All bank fields are required' }, { status: 400 });
      }

      // If setting as default, unset other defaults
      if (isDefault) {
        await db.update(bankAccounts)
          .set({ isDefault: false })
          .where(eq(bankAccounts.userId, session.userId));
      }

      const id = crypto.randomUUID();
      await db.insert(bankAccounts).values({
        id,
        userId: session.userId,
        bankName,
        accountNumber,
        ifsc,
        accountHolder,
        isDefault: isDefault || false,
        verified: false, // Admin needs to verify
        createdAt: now,
        updatedAt: now,
      });

      return NextResponse.json({ account: { id, type: 'bank', bankName, accountNumber, ifsc, accountHolder, isDefault: isDefault || false, verified: false } });
    }

    if (type === 'upi') {
      const { upiId, isDefault } = data;

      if (!upiId) {
        return NextResponse.json({ error: 'UPI ID is required' }, { status: 400 });
      }

      // Validate UPI format
      if (!upiId.includes('@')) {
        return NextResponse.json({ error: 'Invalid UPI ID format' }, { status: 400 });
      }

      if (isDefault) {
        await db.update(upiAccounts)
          .set({ isDefault: false })
          .where(eq(upiAccounts.userId, session.userId));
      }

      const id = crypto.randomUUID();
      await db.insert(upiAccounts).values({
        id,
        userId: session.userId,
        upiId,
        isDefault: isDefault || false,
        verified: false,
        createdAt: now,
      });

      return NextResponse.json({ account: { id, type: 'upi', upiId, isDefault: isDefault || false, verified: false } });
    }

    if (type === 'usdt') {
      const { address, network, isDefault } = data;

      if (!address || !network) {
        return NextResponse.json({ error: 'Address and network are required' }, { status: 400 });
      }

      if (isDefault) {
        await db.update(usdtAddresses)
          .set({ isDefault: false })
          .where(eq(usdtAddresses.userId, session.userId));
      }

      const id = crypto.randomUUID();
      await db.insert(usdtAddresses).values({
        id,
        userId: session.userId,
        address,
        network,
        isDefault: isDefault || false,
        verified: false,
        createdAt: now,
      });

      return NextResponse.json({ account: { id, type: 'usdt', address, network, isDefault: isDefault || false, verified: false } });
    }

    return NextResponse.json({ error: 'Invalid account type' }, { status: 400 });
  } catch (error) {
    console.error('Add user account error:', error);
    return NextResponse.json({ error: 'Failed to add account' }, { status: 500 });
  }
}