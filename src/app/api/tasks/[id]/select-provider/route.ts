import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const taskId = params.id;
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    if (task.clientId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only the task owner can select a provider' }, { status: 403 });
    }

    const body = await request.json();
    const { providerId } = body;

    if (!providerId) {
      return NextResponse.json({ error: 'Provider ID is required' }, { status: 400 });
    }

    // Update task: set selected provider & transition status to ASSIGNED
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        selectedProviderId: providerId,
        status: 'ASSIGNED',
      },
      include: {
        selectedProvider: {
          select: {
            id: true,
            name: true,
            phone: true,
            profile: true,
          },
        },
      },
    });

    // Mark selected application as ACCEPTED, others as REJECTED
    await prisma.application.updateMany({
      where: { taskId, providerId },
      data: { status: 'ACCEPTED' },
    });

    await prisma.application.updateMany({
      where: { taskId, NOT: { providerId } },
      data: { status: 'REJECTED' },
    });

    // Auto-create initial welcome message in task chat
    await prisma.message.create({
      data: {
        taskId,
        senderId: user.id,
        receiverId: providerId,
        content: `Hi! I have selected you for this task: "${task.title}". Let's coordinate the details here.`,
      },
    });

    return NextResponse.json({
      task: updatedTask,
      message: 'Provider selected! Chat is now open to coordinate task details.',
    });
  } catch (error: any) {
    console.error('Select provider error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
