/* Admin Dashboard API - Overview Stats */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { users, wallets, transactions, rechargeOrders, withdrawOrders, bets, games, gameIssues, adminUsers } from '@/db/schema';
import { eq, and, gte, lt, sql, count, sum } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const now = Math.floor(Date.now() / 1000);
    const todayStart = now - (now % 86400);

    // Parallel queries for performance
    const [
      userStats,
      walletStats,
      depositStats,
      withdrawStats,
      betStats,
      gameStats,
    ] = await Promise.all([
      // User stats
      db.select({
        total: count(),
        active: sql`COUNT(CASE WHEN status = 'active' THEN 1 END)`,
        banned: sql`COUNT(CASE WHEN status = 'banned' THEN 1 END)`,
        newToday: sql`COUNT(CASE WHEN created_at >= ${todayStart} THEN 1 END)`,
      }).from(users),

      // Wallet stats
      db.select({
        totalInr: sql`COALESCE(SUM(inr_balance), 0)`,
        totalUsdt: sql`COALESCE(SUM(usdt_balance), 0)`,
        totalArb: sql`COALESCE(SUM(arb_balance), 0)`,
      }).from(wallets),

      // Deposit stats
      db.select({
        pending: sql`COUNT(CASE WHEN status = 'pending' THEN 1 END)`,
        todayAmount: sql`COALESCE(SUM(CASE WHEN created_at >= ${todayStart} AND status IN ('confirmed', 'paid') THEN amount END), 0)`,
        todayCount: sql`COUNT(CASE WHEN created_at >= ${todayStart} AND status IN ('confirmed', 'paid') THEN 1 END)`,
      }).from(rechargeOrders),

      // Withdrawal stats
      db.select({
        pending: sql`COUNT(CASE WHEN status IN ('pending', 'pending_review') THEN 1 END)`,
        todayAmount: sql`COALESCE(SUM(CASE WHEN created_at >= ${todayStart} AND status IN ('approved', 'completed') THEN actual_amount END), 0)`,
        todayCount: sql`COUNT(CASE WHEN created_at >= ${todayStart} AND status IN ('approved', 'completed') THEN 1 END)`,
      }).from(withdrawOrders),

      // Bet stats
      db.select({
        todayCount: sql`COUNT(CASE WHEN created_at >= ${todayStart} THEN 1 END)`,
        todayVolume: sql`COALESCE(SUM(CASE WHEN created_at >= ${todayStart} THEN amount END), 0)`,
        pendingSettlement: sql`COUNT(CASE WHEN status = 'pending' THEN 1 END)`,
      }).from(bets),

      // Game stats
      db.select({
        active: sql`COUNT(CASE WHEN status = 'active' THEN 1 END)`,
        maintenance: sql`COUNT(CASE WHEN status = 'maintenance' THEN 1 END)`,
      }).from(games),
    ]);

    return NextResponse.json({
      users: userStats[0],
      wallet: walletStats[0],
      deposits: depositStats[0],
      withdrawals: withdrawStats[0],
      bets: betStats[0],
      games: gameStats[0],
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 });
  }
}