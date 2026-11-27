import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        profile: true,
        _count: {
          select: {
            postedTasks: true,
            assignedTasks: true,
            applications: true,
          },
        },
      },
    });

    return NextResponse.json({ user: fullUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      bio,
      occupation,
      categories,
      area,
      avatarUrl,
      isClient,
      isProvider,
      verificationDoc,
    } = body;

    // Dual role update (FR-03: Allow one account to use client and provider roles)
    const userUpdateData: any = {};
    if (name) userUpdateData.name = name;
    if (typeof isClient === 'boolean') userUpdateData.isClient = isClient;
    if (typeof isProvider === 'boolean') userUpdateData.isProvider = isProvider;

    if (Object.keys(userUpdateData).length > 0) {
      await prisma.user.update({
        where: { id: user.id },
        data: userUpdateData,
      });
    }

    // Profile updates
    const profileUpdateData: any = {};
    if (bio !== undefined) profileUpdateData.bio = bio;
    if (occupation !== undefined) profileUpdateData.occupation = occupation;
    if (area !== undefined) profileUpdateData.area = area;
    if (avatarUrl !== undefined) profileUpdateData.avatarUrl = avatarUrl;
    if (categories !== undefined) {
      profileUpdateData.categories = typeof categories === 'string' ? categories : JSON.stringify(categories);
    }
    if (verificationDoc) {
      profileUpdateData.verificationDoc = verificationDoc;
      profileUpdateData.verificationStatus = 'PENDING'; // Submitted for admin review
    }

    const updatedProfile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: profileUpdateData,
      create: {
        userId: user.id,
        ...profileUpdateData,
      },
    });

    return NextResponse.json({
      message: 'Profile updated successfully!',
      profile: updatedProfile,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
