/* Admin Games API - List, Configure */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { games, gameIssues, bets } from '@/db/schema';
import { eq, desc, sql, count, gte } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const now = Math.floor(Date.now() / 1000);
    const todayStart = now - (now % 86400);

    const gameList = await db.select({
      id: games.id,
      code: games.code,
      name: games.name,
      type: games.type,
      status: games.status,
      config: games.config,
      minBet: games.minBet,
      maxBet: games.maxBet,
      drawIntervalSeconds: games.drawIntervalSeconds,
      sortOrder: games.sortOrder,
      todayVolume: sql`COALESCE((SELECT SUM(amount) FROM bets WHERE game_id = ${games.id} AND created_at >= ${todayStart}), 0)`,
      todayBets: sql`COALESCE((SELECT COUNT(*) FROM bets WHERE game_id = ${games.id} AND created_at >= ${todayStart}), 0)`,
      pendingIssues: sql`(SELECT COUNT(*) FROM game_issues WHERE game_id = ${games.id} AND status IN ('open', 'closed', 'drawing'))`,
      createdAt: games.createdAt,
      updatedAt: games.updatedAt,
    })
    .from(games)
    .orderBy(games.sortOrder);

    return NextResponse.json({ data: gameList });
  } catch (error) {
    console.error('Admin games list error:', error);
    return NextResponse.json({ error: 'Failed to fetch games' }, { status: 500 });
  }
}