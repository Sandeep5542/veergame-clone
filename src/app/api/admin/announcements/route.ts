/* Admin Announcements API - List, Create, Update */

import { NextRequest, NextResponse } from 'next/server';
import { createDb } from '@/db/client';
import { announcements, adminActions } from '@/db/schema';
import { eq, desc, and, sql, count } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const offset = (page - 1) * limit;

    const [{ total }] = await db.select({ total: count() }).from(announcements);

    const announcementList = await db.select()
      .from(announcements)
      .orderBy(desc(announcements.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data: announcementList.map((a: any) => ({
        ...a,
        startAt: Number(a.startAt),
        endAt: a.endAt ? Number(a.endAt) : null,
        createdAt: Number(a.createdAt),
        updatedAt: Number(a.updatedAt),
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Admin announcements list error:', error);
    return NextResponse.json({ error: 'Failed to fetch announcements' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const env = (request as any).env;
    if (!env?.DB) {
      return NextResponse.json({ error: 'Database not available' }, { status: 500 });
    }

    const db = createDb(env);
    const body = await request.json();
    const { title, content, type, target, linkUrl, imageUrl, startAt, endAt } = body;

    if (!title || !content || !type) {
      return NextResponse.json({ error: 'Title, content, and type are required' }, { status: 400 });
    }

    const now = Math.floor(Date.now() / 1000);

    const result = await db.insert(announcements).values({
      title,
      content,
      type,
      target: target || 'all',
      linkUrl,
      imageUrl,
      startAt: startAt ? Math.floor(new Date(startAt).getTime() / 1000) : now,
      endAt: endAt ? Math.floor(new Date(endAt).getTime() / 1000) : null,
      isActive: true,
      createdBy: 'admin-current',
      createdAt: now,
      updatedAt: now,
    }).returning();

    const createdAnnouncement = result[0];
    const id = createdAnnouncement.id;

    // Log admin action
    await db.insert(adminActions).values({
      adminId: 'admin-current',
      action: 'announcement.create',
      targetType: 'announcement',
      targetId: id,
      before: null,
      after: { id, title, content, type, target: target || 'all' },
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      createdAt: now,
    });

    return NextResponse.json({ announcement: {
      ...createdAnnouncement,
      startAt: Number(createdAnnouncement.startAt),
      endAt: createdAnnouncement.endAt ? Number(createdAnnouncement.endAt) : null,
      createdAt: Number(createdAnnouncement.createdAt),
      updatedAt: Number(createdAnnouncement.updatedAt),
    }});
  } catch (error) {
    console.error('Admin announcement create error:', error);
    return NextResponse.json({ error: 'Failed to create announcement' }, { status: 500 });
  }
}