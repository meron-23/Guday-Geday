import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const taskId = params.id;
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: {
        id: true,
        clientId: true,
        selectedProviderId: true,
        status: true,
      },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const isClient = task.clientId === user.id;
    const isProvider = task.selectedProviderId === user.id;
    const isStaff = user.role === 'ADMIN' || user.role === 'MODERATOR';

    // Section 9: "Chats private by default. Moderator access only for a reported dispute or authorized support case."
    if (!isClient && !isProvider && !isStaff) {
      return NextResponse.json(
        { error: 'You do not have permission to view this conversation' },
        { status: 403 }
      );
    }

    const messages = await prisma.message.findMany({
      where: { taskId },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            profile: {
              select: { avatarUrl: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ messages });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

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
        { error: 'Only the client and assigned provider can message in this task' },
        { status: 403 }
      );
    }

    const receiverId = isClient ? task.selectedProviderId : task.clientId;
    if (!receiverId) {
      return NextResponse.json({ error: 'No recipient assigned' }, { status: 400 });
    }

    const body = await request.json();
    const { content, attachmentUrl } = body;

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Message content cannot be empty' }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        taskId,
        senderId: user.id,
        receiverId,
        content: content.trim(),
        attachmentUrl: attachmentUrl || null,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            profile: { select: { avatarUrl: true } },
          },
        },
      },
    });

    return NextResponse.json({ message });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
