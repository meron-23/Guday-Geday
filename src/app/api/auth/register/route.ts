import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, signToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, password, roleType, occupation, area, bio } = body;

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { error: 'Name, email, phone, and password are required' },
        { status: 400 }
      );
    }

    // Check existing
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or phone already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const isClient = roleType === 'CLIENT' || roleType === 'BOTH' || !roleType;
    const isProvider = roleType === 'PROVIDER' || roleType === 'BOTH';

    // Generate 6-digit OTP code for instant verification simulation
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        isClient,
        isProvider,
        phoneVerified: false,
        emailVerified: false,
        otpCode,
        profile: {
          create: {
            bio: bio || (isProvider ? 'Eager service provider ready to assist with errands in Addis Ababa.' : 'Client looking for dependable errand assistance.'),
            occupation: occupation || (isProvider ? 'Freelance Errand Specialist' : 'Professional'),
            area: area || 'Bole',
            providerLevel: 'NEW',
            verificationStatus: 'UNVERIFIED',
          },
        },
      },
      include: {
        profile: true,
      },
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      role: user.role,
      isClient: user.isClient,
      isProvider: user.isProvider,
    });

    const response = NextResponse.json({
      message: 'Registration successful. Please verify contact with OTP code.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isClient: user.isClient,
        isProvider: user.isProvider,
        phoneVerified: user.phoneVerified,
        emailVerified: user.emailVerified,
        role: user.role,
        profile: user.profile,
      },
      simulatedOtp: otpCode, // Provided for smooth demonstration in MVP
    });

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
