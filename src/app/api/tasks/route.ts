import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const area = searchParams.get('area');
    const status = searchParams.get('status');
    const q = searchParams.get('q');
    const clientId = searchParams.get('clientId');
    const providerId = searchParams.get('providerId');

    const where: any = {};

    if (category && category !== 'all') {
      where.category = category;
    }
    if (area && area !== 'all') {
      where.area = area;
    }
    if (status && status !== 'all') {
      where.status = status;
    } else if (!clientId && !providerId && !status) {
      // Default feed shows OPEN tasks
      where.status = 'OPEN';
    }

    if (clientId) {
      where.clientId = clientId;
    }

    if (providerId) {
      where.OR = [
        { selectedProviderId: providerId },
        { applications: { some: { providerId } } },
      ];
    }

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            profile: {
              select: {
                area: true,
                avatarUrl: true,
                ratingAvg: true,
                ratingCount: true,
              },
            },
          },
        },
        selectedProvider: {
          select: {
            id: true,
            name: true,
            profile: {
              select: {
                area: true,
                avatarUrl: true,
                providerLevel: true,
                ratingAvg: true,
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
            messages: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ tasks });
  } catch (error: any) {
    console.error('Fetch tasks error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to post a task' }, { status: 401 });
    }

    // Must be contact verified per FR-02
    if (!user.phoneVerified && !user.emailVerified) {
      return NextResponse.json(
        { error: 'Please verify your phone or email before posting a task' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, category, area, deadline, budget, attachmentUrl, isDraft } = body;

    if (!title || !description || !category || !area || budget === undefined) {
      return NextResponse.json(
        { error: 'Title, description, category, area, and budget are required' },
        { status: 400 }
      );
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        category,
        area,
        deadline: deadline ? new Date(deadline) : null,
        budget: parseFloat(budget),
        attachmentUrl: attachmentUrl || null,
        status: isDraft ? 'DRAFT' : 'OPEN',
        clientId: user.id,
      },
    });

    return NextResponse.json({ task, message: 'Task published successfully!' });
  } catch (error: any) {
    console.error('Create task error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
