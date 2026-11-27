import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      include: {
        profile: true,
        _count: {
          select: {
            postedTasks: true,
            assignedTasks: true,
            applications: true,
            reviewsReceived: true,
            disputesReported: true,
            disputesAgainst: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ users });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin privileges required' }, { status: 403 });
    }

    const body = await request.json();
    const { targetUserId, actionType, status, providerLevel, verificationStatus, reason } = body;

    if (!targetUserId || !actionType) {
      return NextResponse.json({ error: 'Target user ID and action type required' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: { profile: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let updatedUser;

    if (actionType === 'UPDATE_STATUS') {
      // ACTIVE, SUSPENDED, BLOCKED
      updatedUser = await prisma.user.update({
        where: { id: targetUserId },
        data: { status },
        include: { profile: true },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminId: user.id,
          action: `SET_USER_STATUS_${status}`,
          targetType: 'USER',
          targetId: targetUserId,
          reason: reason || `Admin updated status to ${status}`,
          details: JSON.stringify({ oldStatus: targetUser.status, newStatus: status }),
        },
      });
    } else if (actionType === 'ASSIGN_PROVIDER_LEVEL') {
      // NEW, VERIFIED, EXPERIENCED, HIGHLY_RATED
      updatedUser = await prisma.user.update({
        where: { id: targetUserId },
        data: {
          profile: {
            update: {
              providerLevel,
            },
          },
        },
        include: { profile: true },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminId: user.id,
          action: 'ASSIGN_PROVIDER_LEVEL',
          targetType: 'USER',
          targetId: targetUserId,
          reason: reason || `Provider level updated to ${providerLevel}`,
          details: JSON.stringify({
            oldLevel: targetUser.profile?.providerLevel,
            newLevel: providerLevel,
          }),
        },
      });
    } else if (actionType === 'SET_VERIFICATION') {
      // UNVERIFIED, PENDING, VERIFIED, REJECTED
      updatedUser = await prisma.user.update({
        where: { id: targetUserId },
        data: {
          profile: {
            update: {
              verificationStatus,
            },
          },
        },
        include: { profile: true },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminId: user.id,
          action: `SET_VERIFICATION_${verificationStatus}`,
          targetType: 'USER',
          targetId: targetUserId,
          reason: reason || `Admin set verification status to ${verificationStatus}`,
          details: JSON.stringify({
            oldVerification: targetUser.profile?.verificationStatus,
            newVerification: verificationStatus,
          }),
        },
      });
    }

    return NextResponse.json({
      user: updatedUser,
      message: 'User updated and action recorded in audit log.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
