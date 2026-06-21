import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const INGEST_SECRET = process.env.INGEST_SECRET;

interface UniversityData {
  id?: string;
  name: string;
  country: string;
  city: string;
  description?: string;
  website?: string;
}

interface PrepCourseData {
  id?: string;
  name: string;
  description?: string;
  universityId: string;
}

interface ModuleData {
  id?: string;
  title: string;
  content: string;
  prepCourseId: string;
  order: number;
}

interface UpdateFeedData {
  id?: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  publishedAt: string;
}

type IngestData = UniversityData | PrepCourseData | ModuleData | UpdateFeedData;

interface IngestPayload {
  type: 'university' | 'prepCourse' | 'module' | 'updateFeed';
  data: IngestData;
}

export async function POST(request: NextRequest) {
  // Verify secret
  const authHeader = request.headers.get('authorization');
  if (!INGEST_SECRET || authHeader !== `Bearer ${INGEST_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type, data } = body as IngestPayload;

    if (!type || !data) {
      return NextResponse.json(
        { error: 'Missing required fields: type, data' },
        { status: 400 }
      );
    }

    let result;

    switch (type) {
      case 'university':
        result = await ingestUniversity(data as UniversityData);
        break;
      case 'prepCourse':
        result = await ingestPrepCourse(data as PrepCourseData);
        break;
      case 'module':
        result = await ingestModule(data as ModuleData);
        break;
      case 'updateFeed':
        result = await ingestUpdateFeed(data as UpdateFeedData);
        break;
      default:
        return NextResponse.json(
          { error: `Unknown type: ${type}` },
          { status: 400 }
        );
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Ingestion error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function ingestUniversity(data: UniversityData) {
  const { id, name, country, city, description, website } = data;

  if (!name || !country || !city) {
    throw new Error('Missing required fields: name, country, city');
  }

  return prisma.university.upsert({
    where: { id: id || '' },
    update: {
      name,
      country,
      city,
      description,
      website,
    },
    create: {
      name,
      country,
      city,
      description,
      website,
    },
  });
}

async function ingestPrepCourse(data: PrepCourseData) {
  const { id, name, description, universityId } = data;

  if (!name || !universityId) {
    throw new Error('Missing required fields: name, universityId');
  }

  return prisma.prepCourse.upsert({
    where: { id: id || '' },
    update: {
      name,
      description,
      universityId,
    },
    create: {
      name,
      description,
      universityId,
    },
  });
}

async function ingestModule(data: ModuleData) {
  const { id, title, content, prepCourseId, order } = data;

  if (!title || !content || !prepCourseId || order === undefined) {
    throw new Error('Missing required fields: title, content, prepCourseId, order');
  }

  return prisma.module.upsert({
    where: { id: id || '' },
    update: {
      title,
      content,
      prepCourseId,
      order,
    },
    create: {
      title,
      content,
      prepCourseId,
      order,
    },
  });
}

async function ingestUpdateFeed(data: UpdateFeedData) {
  const { id, title, summary, link, source, publishedAt } = data;

  if (!title || !summary || !link || !source || !publishedAt) {
    throw new Error('Missing required fields: title, summary, link, source, publishedAt');
  }

  return prisma.updateFeed.upsert({
    where: { id: id || '' },
    update: {
      title,
      summary,
      link,
      source,
      publishedAt: new Date(publishedAt),
    },
    create: {
      title,
      summary,
      link,
      source,
      publishedAt: new Date(publishedAt),
    },
  });
}