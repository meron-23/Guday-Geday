import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const taskId = params.id;
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            phoneVerified: true,
            profile: true,
          },
        },
        selectedProvider: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            phoneVerified: true,
            profile: true,
          },
        },
        applications: {
          include: {
            provider: {
              select: {
                id: true,
                name: true,
                phoneVerified: true,
                profile: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        reviews: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
                profile: { select: { avatarUrl: true } },
              },
            },
          },
        },
        disputes: {
          include: {
            reporter: { select: { id: true, name: true } },
            moderator: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ task });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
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

    const body = await request.json();
    const { action, status, title, description, category, area, budget, deadline } = body;

    const isClient = task.clientId === user.id;
    const isProvider = task.selectedProviderId === user.id;
    const isAdminOrMod = user.role === 'ADMIN' || user.role === 'MODERATOR';

    // 1. Client updating task details while draft or open
    if (action === 'EDIT_DETAILS') {
      if (!isClient && !isAdminOrMod) {
        return NextResponse.json({ error: 'Only the task owner can edit details' }, { status: 403 });
      }
      if (task.status !== 'DRAFT' && task.status !== 'OPEN') {
        return NextResponse.json({ error: 'Cannot edit task after a provider is assigned' }, { status: 400 });
      }

      const updated = await prisma.task.update({
        where: { id: taskId },
        data: {
          title: title || task.title,
          description: description || task.description,
          category: category || task.category,
          area: area || task.area,
          budget: budget ? parseFloat(budget) : task.budget,
          deadline: deadline ? new Date(deadline) : task.deadline,
        },
      });
      return NextResponse.json({ task: updated, message: 'Task updated successfully' });
    }

    // 2. Lifecycle transitions
    if (action === 'START_PROGRESS') {
      if (!isProvider && !isAdminOrMod) {
        return NextResponse.json({ error: 'Only the assigned provider can start progress' }, { status: 403 });
      }
      const updated = await prisma.task.update({
        where: { id: taskId },
        data: { status: 'IN_PROGRESS' },
      });
      return NextResponse.json({ task: updated, message: 'Task is now in progress' });
    }

    if (action === 'REQUEST_COMPLETION') {
      if (!isProvider && !isAdminOrMod) {
        return NextResponse.json({ error: 'Only the assigned provider can request completion' }, { status: 403 });
      }
      const updated = await prisma.task.update({
        where: { id: taskId },
        data: { status: 'COMPLETION_REQUESTED' },
      });
      return NextResponse.json({ task: updated, message: 'Completion requested. Awaiting client confirmation.' });
    }

    if (action === 'CONFIRM_COMPLETION') {
      if (!isClient && !isAdminOrMod) {
        return NextResponse.json({ error: 'Only the client can confirm task completion' }, { status: 403 });
      }
      const updated = await prisma.task.update({
        where: { id: taskId },
        data: { status: 'COMPLETED' },
      });

      // Update provider stats
      if (task.selectedProviderId) {
        await prisma.profile.update({
          where: { userId: task.selectedProviderId },
          data: { completedTasksCount: { increment: 1 } },
        });
      }

      return NextResponse.json({ task: updated, message: 'Task marked as completed! You can now leave a review.' });
    }

    if (action === 'CANCEL') {
      if (!isClient && !isAdminOrMod) {
        return NextResponse.json({ error: 'Only client or admin can cancel task' }, { status: 403 });
      }
      const updated = await prisma.task.update({
        where: { id: taskId },
        data: { status: 'CANCELLED' },
      });
      return NextResponse.json({ task: updated, message: 'Task cancelled.' });
    }

    // Admin direct status update
    if (status && isAdminOrMod) {
      const updated = await prisma.task.update({
        where: { id: taskId },
        data: { status },
      });
      return NextResponse.json({ task: updated, message: 'Status updated by admin/moderator' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
