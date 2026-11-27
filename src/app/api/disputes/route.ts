import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isStaff = user.role === 'ADMIN' || user.role === 'MODERATOR';

    const where: any = isStaff
      ? {}
      : {
          OR: [{ reporterId: user.id }, { respondentId: user.id }],
        };

    const disputes = await prisma.dispute.findMany({
      where,
      include: {
        task: {
          select: {
            id: true,
            title: true,
            status: true,
            budget: true,
            area: true,
          },
        },
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        respondent: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        moderator: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ disputes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { taskId, reason, description } = body;

    if (!taskId || !reason) {
      return NextResponse.json({ error: 'Task ID and reason are required' }, { status: 400 });
    }

    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const isClient = task.clientId === user.id;
    const isProvider = task.selectedProviderId === user.id;

    if (!isClient && !isProvider) {
      return NextResponse.json(
        { error: 'Only task participants can file a dispute' },
        { status: 403 }
      );
    }

    const respondentId = isClient ? task.selectedProviderId : task.clientId;
    if (!respondentId) {
      return NextResponse.json({ error: 'No counterpart to dispute against' }, { status: 400 });
    }

    // Update task status to DISPUTED
    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'DISPUTED' },
    });

    const dispute = await prisma.dispute.create({
      data: {
        taskId,
        reporterId: user.id,
        respondentId,
        reason,
        description: description?.trim() || null,
        status: 'OPEN',
      },
      include: {
        task: true,
      },
    });

    return NextResponse.json({
      dispute,
      message: 'Dispute case created. A platform moderator will review the task history and chat.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
