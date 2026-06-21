import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const prepCourses = await prisma.prepCourse.findMany({
      include: {
        university: true,
        modules: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json({ prepCourses });
  } catch (error) {
    console.error('Error fetching prep courses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prep courses' },
      { status: 500 }
    );
  }
}