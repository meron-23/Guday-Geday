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
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    if (task.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Reviews can only be submitted after the task is completed' },
        { status: 400 }
      );
    }

    const isClient = task.clientId === user.id;
    const isProvider = task.selectedProviderId === user.id;

    if (!isClient && !isProvider) {
      return NextResponse.json(
        { error: 'Only participants in this task can submit a review' },
        { status: 403 }
      );
    }

    // Check if already reviewed
    const existingReview = await prisma.review.findUnique({
      where: {
        taskId_reviewerId: {
          taskId,
          reviewerId: user.id,
        },
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: 'You have already reviewed this task (FR-14 allows one review per party)' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { rating, comment } = body;

    const ratingVal = parseInt(rating, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return NextResponse.json({ error: 'Rating must be an integer between 1 and 5' }, { status: 400 });
    }

    const revieweeId = isClient ? task.selectedProviderId! : task.clientId;
    const roleType = isClient ? 'CLIENT_TO_PROVIDER' : 'PROVIDER_TO_CLIENT';

    const review = await prisma.review.create({
      data: {
        taskId,
        reviewerId: user.id,
        revieweeId,
        roleType,
        rating: ratingVal,
        comment: comment?.trim() || null,
      },
    });

    // Update reviewee profile rating metrics
    const allReviews = await prisma.review.findMany({
      where: { revieweeId },
    });

    const totalRatings = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRatings / allReviews.length;

    await prisma.profile.update({
      where: { userId: revieweeId },
      data: {
        ratingAvg: Math.round(avgRating * 10) / 10,
        ratingCount: allReviews.length,
      },
    });

    return NextResponse.json({
      review,
      message: 'Review submitted successfully. Thank you for building trust on Guday Geday!',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
