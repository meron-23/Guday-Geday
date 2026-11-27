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
      return NextResponse.json({ error: 'Please sign in to apply' }, { status: 401 });
    }

    // Contact verification check per FR-02
    if (!user.phoneVerified && !user.emailVerified) {
      return NextResponse.json(
        { error: 'Please verify your phone or email before applying for tasks' },
        { status: 403 }
      );
    }

    const taskId = params.id;
    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    if (task.clientId === user.id) {
      return NextResponse.json({ error: 'You cannot apply to your own task' }, { status: 400 });
    }

    if (task.status !== 'OPEN') {
      return NextResponse.json({ error: 'This task is not open for applications' }, { status: 400 });
    }

    const body = await request.json();
    const { message, availability } = body;

    if (!message) {
      return NextResponse.json({ error: 'Application message is required' }, { status: 400 });
    }

    // Create or update application
    const application = await prisma.application.upsert({
      where: {
        taskId_providerId: {
          taskId,
          providerId: user.id,
        },
      },
      update: {
        message,
        availability,
        status: 'PENDING',
      },
      create: {
        taskId,
        providerId: user.id,
        message,
        availability,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      application,
      message: 'Application submitted successfully to client!',
    });
  } catch (error: any) {
    console.error('Application error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const taskId = params.id;
    await prisma.application.deleteMany({
      where: {
        taskId,
        providerId: user.id,
        status: 'PENDING',
      },
    });

    return NextResponse.json({ message: 'Application withdrawn successfully.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
