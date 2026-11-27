import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
      return NextResponse.json({ error: 'Unauthorized moderator access required' }, { status: 403 });
    }

    const disputeId = params.id;
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId },
      include: { task: true },
    });

    if (!dispute) {
      return NextResponse.json({ error: 'Dispute not found' }, { status: 404 });
    }

    const body = await request.json();
    const { status, resolutionNotes, outcome, taskNewStatus, penaltyAction } = body;

    const updated = await prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status: status || dispute.status,
        resolutionNotes: resolutionNotes || dispute.resolutionNotes,
        outcome: outcome || dispute.outcome,
        moderatorId: user.id,
      },
    });

    if (taskNewStatus) {
      await prisma.task.update({
        where: { id: dispute.taskId },
        data: { status: taskNewStatus },
      });
    }

    // Apply account action if requested
    if (penaltyAction === 'WARN_RESPONDENT') {
      // Log warning in audit log
      await prisma.adminAuditLog.create({
        data: {
          adminId: user.id,
          action: 'WARN_USER',
          targetType: 'USER',
          targetId: dispute.respondentId,
          reason: `Warning issued regarding dispute on task "${dispute.task.title}": ${resolutionNotes}`,
        },
      });
    } else if (penaltyAction === 'SUSPEND_RESPONDENT') {
      await prisma.user.update({
        where: { id: dispute.respondentId },
        data: { status: 'SUSPENDED' },
      });
      await prisma.adminAuditLog.create({
        data: {
          adminId: user.id,
          action: 'SUSPEND_USER',
          targetType: 'USER',
          targetId: dispute.respondentId,
          reason: `Account suspended following dispute resolution: ${resolutionNotes}`,
        },
      });
    }

    // Log the resolution action in audit log per FR-20
    await prisma.adminAuditLog.create({
      data: {
        adminId: user.id,
        action: 'RESOLVE_DISPUTE',
        targetType: 'DISPUTE',
        targetId: disputeId,
        reason: resolutionNotes || 'Dispute resolved by moderator',
        details: JSON.stringify({ outcome, status: updated.status, taskStatus: taskNewStatus }),
      },
    });

    return NextResponse.json({
      dispute: updated,
      message: 'Dispute resolution recorded and logged in audit history.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
