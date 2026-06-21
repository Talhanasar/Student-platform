import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Default and maximum results per request. `limit` query param overrides the
// default but is clamped to MAX_LIMIT so a client can't request the whole table.
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get('limit');
    let limit = DEFAULT_LIMIT;
    if (raw !== null) {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = Math.min(parsed, MAX_LIMIT);
      }
    }

    const updates = await prisma.updateFeed.findMany({
      orderBy: {
        publishedAt: 'desc',
      },
      take: limit,
    });

    return NextResponse.json({ updates });
  } catch (error) {
    console.error('Error fetching updates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch updates' },
      { status: 500 }
    );
  }
}
