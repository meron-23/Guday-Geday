import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    const prohibitedRules = await prisma.prohibitedRule.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ categories, prohibitedRules });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin privileges required' }, { status: 403 });
    }

    const body = await request.json();
    const { name, nameAm, slug, icon, description } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        name,
        nameAm: nameAm || name,
        slug,
        icon: icon || 'Briefcase',
        description: description || '',
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        adminId: user.id,
        action: 'CREATE_CATEGORY',
        targetType: 'CATEGORY',
        targetId: category.id,
        reason: `Created new category: ${name}`,
      },
    });

    return NextResponse.json({ category, message: 'Category created successfully!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
