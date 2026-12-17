/* User Profile API */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users, wallets, vipLevels, vipRecords } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getSession } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);

    // Get session from cookie
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
    if (!user[0]) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const wallet = await db.select().from(wallets).where(eq(wallets.userId, session.userId)).limit(1);

    // Get VIP info
    const vipLevelData = await db.select().from(vipLevels).where(eq(vipLevels.level, user[0].vipLevel)).limit(1);
    const vipRecord = await db.select().from(vipRecords).where(eq(vipRecords.userId, session.userId)).orderBy(desc(vipRecords.recordDate)).limit(1);

    const vipInfo = {
      level: user[0].vipLevel,
      name: vipLevelData[0]?.name || 'No VIP',
      exp: user[0].vipExp,
      nextLevelExp: vipLevelData[0]?.maxExp || null,
      dailyRebateRate: vipLevelData[0]?.dailyRebateRate || 0,
      weeklyRebateRate: vipLevelData[0]?.weeklyRebateRate || 0,
      monthlyRebateRate: vipLevelData[0]?.monthlyRebateRate || 0,
      privileges: vipLevelData[0]?.privileges || {},
      todayRebate: vipRecord[0]?.dailyRebate || 0,
      weekRebate: vipRecord[0]?.weeklyRebate || 0,
      monthRebate: vipRecord[0]?.monthlyRebate || 0,
    };

    return NextResponse.json({
      user: {
        id: user[0].id,
        phone: user[0].phone,
        email: user[0].email,
        inviteCode: user[0].inviteCode,
        parentId: user[0].parentId,
        vipLevel: user[0].vipLevel,
        vipExp: user[0].vipExp,
        status: user[0].status,
        kycStatus: user[0].kycStatus,
        createdAt: user[0].createdAt,
      },
      wallet: wallet[0] || { inrBalance: 0, usdtBalance: 0, arbBalance: 0, frozenInr: 0, frozenUsdt: 0, frozenArb: 0 },
      vip: vipInfo,
    });
  } catch (error) {
    console.error('Profile error:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}