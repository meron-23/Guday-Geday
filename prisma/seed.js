const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database for Guday Geday...');

  // Clean existing data
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.dispute.deleteMany();
  await prisma.application.deleteMany();
  await prisma.task.deleteMany();
  await prisma.adminAuditLog.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.category.deleteMany();
  await prisma.prohibitedRule.deleteMany();

  // Categories
  const categories = [
    {
      slug: "errands-delivery",
      name: "Everyday Errands & Delivery",
      nameAm: "የዕለት ተዕለት ጉዳዮች እና መልእክት",
      icon: "Truck",
      description: "Document pickup/dropoff, local package courier, small grocery or market buying.",
      sortOrder: 1,
    },
    {
      slug: "office-admin",
      name: "Office & Administrative Errands",
      nameAm: "የቢሮ እና አስተዳደራዊ ጉዳዮች",
      icon: "Briefcase",
      description: "Permitted document submissions, printing/copying runs, bank queuing, bill settlements.",
      sortOrder: 2,
    },
    {
      slug: "queuing-waiting",
      name: "Queuing & Line Holding",
      nameAm: "ሰልፍ መያዝ እና መጠበቅ",
      icon: "Clock",
      description: "Standing in queues for tickets, appointments, or administrative service slots.",
      sortOrder: 3,
    },
    {
      slug: "shopping-purchases",
      name: "Market Shopping & Sourcing",
      nameAm: "የገበያ ግብይት እና ዕቃ ፍለጋ",
      icon: "ShoppingBag",
      description: "Finding specific spare parts, Mercato supplies, fabric, hardware, or gift pickup.",
      sortOrder: 4,
    },
    {
      slug: "home-assistance",
      name: "Practical Home Assistance",
      nameAm: "የቤት ውስጥ ድጋፍ እና እገዛ",
      icon: "Home",
      description: "Furniture moving help, minor handyperson checks, technician appointment accompaniment.",
      sortOrder: 5,
    },
    {
      slug: "tech-device",
      name: "Tech & Device Errands",
      nameAm: "የቴክኖሎጂ እና ዕቃ ጥገና ጉዳዮች",
      icon: "Cpu",
      description: "Taking laptops or phones to trusted repair shops, cable/adapter sourcing, printer setup.",
      sortOrder: 6,
    }
  ];

  for (const cat of categories) {
    await prisma.category.create({ data: cat });
  }

  // Prohibited Rules
  const prohibitedRules = [
    {
      title: "No Unlawful Document Procurement or Forgery",
      titleAm: "ህገ-ወጥ ሰነዶችን ማዘጋጀት ወይም ማጭበርበር በጥብቅ የተከለከለ ነው",
      description: "Procuring fake government stamps, counterfeiting certificates, or bypassing statutory verification is strictly banned.",
      descriptionAm: "የመንግስት ማህተም፣ ሀሰተኛ ሰነድ ማዘጋጀት ወይም ህጋዊ መስፈርቶችን ማለፍ በፍጹም አይፈቀድም።"
    },
    {
      title: "No Bribery or Official Impersonation",
      titleAm: "ጉቦ መስጠት ወይም የመንግስት ሰራተኛ መስሎ መቅረብ የተከለከለ ነው",
      description: "Users cannot ask providers to bribe public officials or misrepresent identity in official proceedings.",
      descriptionAm: "በመንግስት መስሪያ ቤት ጉቦ መስጠት ወይም ሰራተኛ መስሎ ማጭበርበር አይፈቀድም።"
    },
    {
      title: "No Prohibited Substances or Dangerous Goods",
      titleAm: "የተከለከሉ እጾች ወይም አደገኛ ነገሮችን ማጓጓዝ የተከለከለ ነው",
      description: "Transport of controlled narcotics, firearms, explosive materials, or contraband is illegal and immediately reported.",
      descriptionAm: "አደገኛ እጾች፣ የጦር መሳሪያዎች ወይም ህገ-ወጥ እቃዎችን ማስተላለፍ የተከለከለ ነው።"
    },
    {
      title: "Direct Physical Harassment or Surveillance Banned",
      titleAm: "ሰዎችን መከታተል፣ መሰለል ወይም ማስፈራራት የተከለከለ ነው",
      description: "Stalking individuals, clandestine private spying, or aggressive debt collection is not permitted.",
      descriptionAm: "የሰዎችን ግላዊነት መንካት ወይም ማስፈራራት በህግ ያስቀጣል።"
    }
  ];

  for (const rule of prohibitedRules) {
    await prisma.prohibitedRule.create({ data: rule });
  }

  const defaultPasswordHash = await bcrypt.hash("password123", 10);
  const adminPasswordHash = await bcrypt.hash("admin123", 10);

  // 1. Admin
  const adminUser = await prisma.user.create({
    data: {
      name: "Tadesse Kebede (Platform Admin)",
      email: "admin@gudaygeday.et",
      phone: "+251911000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isClient: true,
      isProvider: false,
      status: "ACTIVE",
      phoneVerified: true,
      emailVerified: true,
      profile: {
        create: {
          bio: "Platform supervisor overseeing safety, category rules, and marketplace disputes.",
          occupation: "Operations Lead",
          area: "Bole",
          avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
          providerLevel: "VERIFIED",
          verificationStatus: "VERIFIED"
        }
      }
    }
  });

  // 2. Moderator
  const modUser = await prisma.user.create({
    data: {
      name: "Rahel Alemu (Support Moderator)",
      email: "moderator@gudaygeday.et",
      phone: "+251911000002",
      passwordHash: adminPasswordHash,
      role: "MODERATOR",
      isClient: true,
      isProvider: false,
      status: "ACTIVE",
      phoneVerified: true,
      emailVerified: true,
      profile: {
        create: {
          bio: "Customer trust officer handling report reviews and dispute mediation.",
          occupation: "Community Support",
          area: "Kazanchis",
          avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
          providerLevel: "VERIFIED",
          verificationStatus: "VERIFIED"
        }
      }
    }
  });

  // 3. Client User (Solomon)
  const clientSolomon = await prisma.user.create({
    data: {
      name: "Solomon Getachew",
      email: "client.solomon@gmail.com",
      phone: "+251911223344",
      passwordHash: defaultPasswordHash,
      role: "USER",
      isClient: true,
      isProvider: false,
      status: "ACTIVE",
      phoneVerified: true,
      emailVerified: true,
      profile: {
        create: {
          bio: "Busy architect working in Bole Medhanialem. Frequently needs document courier runs and market purchases.",
          occupation: "Architect & Consultant",
          area: "Bole",
          avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
          providerLevel: "NEW",
          verificationStatus: "VERIFIED"
        }
      }
    }
  });

  // 4. Provider 1 - Verified & Highly Rated (Dawit)
  const providerDawit = await prisma.user.create({
    data: {
      name: "Dawit Haile",
      email: "bale.dawit@gmail.com",
      phone: "+251922334455",
      passwordHash: defaultPasswordHash,
      role: "USER",
      isClient: true,
      isProvider: true,
      status: "ACTIVE",
      phoneVerified: true,
      emailVerified: true,
      profile: {
        create: {
          bio: "Experienced errand runner in Addis Ababa. I specialize in fast office document delivery, bank queues, and tech errands. Reliable with on-time delivery record.",
          occupation: "Professional Errand Specialist",
          categories: JSON.stringify(["errands-delivery", "office-admin", "queuing-waiting"]),
          area: "Bole",
          avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
          providerLevel: "HIGHLY_RATED",
          verificationStatus: "VERIFIED",
          completedTasksCount: 42,
          ratingAvg: 4.9,
          ratingCount: 38
        }
      }
    }
  });

  // 5. Provider 2 - Experienced (Selam)
  const providerSelam = await prisma.user.create({
    data: {
      name: "Selamawit Bekele",
      email: "bale.selam@gmail.com",
      phone: "+251933445566",
      passwordHash: defaultPasswordHash,
      role: "USER",
      isClient: true,
      isProvider: true,
      status: "ACTIVE",
      phoneVerified: true,
      emailVerified: true,
      profile: {
        create: {
          bio: "Mercato shopping pro and practical organizer. Know all the best wholesale shops for construction hardware, textiles, and home supplies.",
          occupation: "Market Sourcing Specialist",
          categories: JSON.stringify(["shopping-purchases", "home-assistance", "errands-delivery"]),
          area: "Piassa",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          providerLevel: "EXPERIENCED",
          verificationStatus: "VERIFIED",
          completedTasksCount: 19,
          ratingAvg: 4.8,
          ratingCount: 16
        }
      }
    }
  });

  // 6. Provider 3 - New (Abebe)
  const providerAbebe = await prisma.user.create({
    data: {
      name: "Abebe Kassaye",
      email: "bale.abebe@gmail.com",
      phone: "+251944556677",
      passwordHash: defaultPasswordHash,
      role: "USER",
      isClient: true,
      isProvider: true,
      status: "ACTIVE",
      phoneVerified: true,
      emailVerified: true,
      profile: {
        create: {
          bio: "Fresh graduate available full-time for errands, line holding, and delivery around Arada, Kazanchis and 4 Kilo.",
          occupation: "Junior Assistant",
          categories: JSON.stringify(["queuing-waiting", "office-admin"]),
          area: "Arada",
          avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150",
          providerLevel: "NEW",
          verificationStatus: "VERIFIED",
          completedTasksCount: 3,
          ratingAvg: 5.0,
          ratingCount: 3
        }
      }
    }
  });

  // 7. Seed Tasks
  // Task 1: OPEN - Document drop at Kirkos Subcity
  const task1 = await prisma.task.create({
    data: {
      title: "Deliver Signed Architectural Blueprints to Kirkos Sub-City Office",
      description: "Need an envelope containing sealed blueprint drawings submitted to the Kirkos Construction Permit Desk (Room 204) before 3:30 PM. Collect the submission stamp acknowledgment slip and bring it back.",
      category: "office-admin",
      area: "Kirkos",
      deadline: new Date(Date.now() + 86400000 * 2),
      budget: 650.0,
      status: "OPEN",
      clientId: clientSolomon.id
    }
  });

  // Application for Task 1 by Abebe
  await prisma.application.create({
    data: {
      taskId: task1.id,
      providerId: providerAbebe.id,
      message: "Hello Ato Solomon, I am based 10 minutes from Kirkos subcity office. I can pick up the drawings at noon and have the stamped receipt by 2:30 PM.",
      availability: "Available immediately today",
      status: "PENDING"
    }
  });

  // Task 2: OPEN - Mercato electrical cable sourcing
  const task2 = await prisma.task.create({
    data: {
      title: "Source 5 Rolls of 2.5mm² Copper Cable from Mercato",
      description: "Looking for someone knowledgeable with electrical shops in Mercato to purchase 5 rolls of certified copper wiring. Exact shop location and specifications provided upon selection. Cash reimbursement handled directly on delivery.",
      category: "shopping-purchases",
      area: "Addis Ketema",
      deadline: new Date(Date.now() + 86400000 * 3),
      budget: 900.0,
      status: "OPEN",
      clientId: clientSolomon.id
    }
  });

  // Application for Task 2 by Selam
  await prisma.application.create({
    data: {
      taskId: task2.id,
      providerId: providerSelam.id,
      message: "I go to Mercato every Tuesday and Thursday. I know the trusted wholesale electrical dealers at Military Tera. Happy to handle this for you.",
      availability: "Tomorrow morning 9:00 AM",
      status: "PENDING"
    }
  });

  // Task 3: ASSIGNED & IN PROGRESS with Dawit (Chat active)
  const task3 = await prisma.task.create({
    data: {
      title: "Queue at Commercial Bank of Ethiopia (Sarbet Branch) for Certified Cheque",
      description: "Need someone to hold a token queue spot at CBE Sarbet branch at opening hours (8:00 AM) so that I can arrive and sign when the turn is near.",
      category: "queuing-waiting",
      area: "Sarbet / Old Airport",
      deadline: new Date(Date.now() + 86400000),
      budget: 500.0,
      status: "IN_PROGRESS",
      clientId: clientSolomon.id,
      selectedProviderId: providerDawit.id
    }
  });

  await prisma.application.create({
    data: {
      taskId: task3.id,
      providerId: providerDawit.id,
      message: "I live near Vatican Embassy right by Sarbet. I will be at the door by 7:45 AM.",
      availability: "Tomorrow morning 7:45 AM",
      status: "ACCEPTED"
    }
  });

  // Chat messages for Task 3
  await prisma.message.create({
    data: {
      taskId: task3.id,
      senderId: clientSolomon.id,
      receiverId: providerDawit.id,
      content: "Hello Dawit, thank you for accepting! Can you confirm you will be there before 8:00 AM?",
      isRead: true,
      createdAt: new Date(Date.now() - 3600000 * 3)
    }
  });

  await prisma.message.create({
    data: {
      taskId: task3.id,
      senderId: providerDawit.id,
      receiverId: clientSolomon.id,
      content: "Yes Ato Solomon, absolutely. I will arrive at 7:45 AM and grab token #04 or #05 as soon as the security opens the door.",
      isRead: true,
      createdAt: new Date(Date.now() - 3600000 * 2)
    }
  });

  await prisma.message.create({
    data: {
      taskId: task3.id,
      senderId: clientSolomon.id,
      receiverId: providerDawit.id,
      content: "Great! Once you have the token, text me the number here and I will walk over from my office in 10 minutes.",
      isRead: false,
      createdAt: new Date(Date.now() - 3600000)
    }
  });

  // Task 4: COMPLETION_REQUESTED - Laptop pickup from Bole Japan
  const task4 = await prisma.task.create({
    data: {
      title: "Pick up serviced ThinkPad laptop from repair workshop in Bole Rwanda",
      description: "Collect repaired laptop from Technocenter near Bole Rwanda, inspect that screen turns on, pay repair bill (ETB 1,800 reimbursable) and deliver to Bole Atlas.",
      category: "tech-device",
      area: "Bole",
      deadline: new Date(),
      budget: 750.0,
      status: "COMPLETION_REQUESTED",
      clientId: clientSolomon.id,
      selectedProviderId: providerDawit.id
    }
  });

  await prisma.application.create({
    data: {
      taskId: task4.id,
      providerId: providerDawit.id,
      message: "I can do this today afternoon. I have experience testing laptop hardware.",
      availability: "Today 2:00 PM",
      status: "ACCEPTED"
    }
  });

  await prisma.message.create({
    data: {
      taskId: task4.id,
      senderId: providerDawit.id,
      receiverId: clientSolomon.id,
      content: "Ato Solomon, I have collected the ThinkPad and tested the boot up. Handed it to your receptionist at Bole Atlas. Requesting completion now!",
      isRead: true,
      createdAt: new Date(Date.now() - 1800000)
    }
  });

  // Task 5: COMPLETED with reviews
  const task5 = await prisma.task.create({
    data: {
      title: "Deliver Urgent Contract Documents to Ministry of Innovation and Technology",
      description: "Fast courier delivery of tender response envelope to MInT near Lycée Ghebre-Mariam. Delivered on time with signed transmission sheet.",
      category: "errands-delivery",
      area: "Arada",
      deadline: new Date(Date.now() - 86400000 * 3),
      budget: 800.0,
      status: "COMPLETED",
      clientId: clientSolomon.id,
      selectedProviderId: providerDawit.id
    }
  });

  // Reviews for Task 5
  await prisma.review.create({
    data: {
      taskId: task5.id,
      reviewerId: clientSolomon.id,
      revieweeId: providerDawit.id,
      roleType: "CLIENT_TO_PROVIDER",
      rating: 5,
      comment: "Dawit was exceptional! Delivered the tender documents 40 minutes ahead of the strict deadline and provided the stamped receipt promptly."
    }
  });

  await prisma.review.create({
    data: {
      taskId: task5.id,
      reviewerId: providerDawit.id,
      revieweeId: clientSolomon.id,
      roleType: "PROVIDER_TO_CLIENT",
      rating: 5,
      comment: "Ato Solomon gave crystal clear instructions and settled the service fee immediately upon completion. Pleasure to work with him!"
    }
  });

  // Task 6: DISPUTED task for moderator/admin demo
  const task6 = await prisma.task.create({
    data: {
      title: "Urgent package collection from Megenagna Zefmesh",
      description: "Package was supposed to be delivered before noon. Disagreement over delivery location and delay.",
      category: "errands-delivery",
      area: "Megenagna",
      deadline: new Date(Date.now() - 86400000),
      budget: 450.0,
      status: "DISPUTED",
      clientId: clientSolomon.id,
      selectedProviderId: providerAbebe.id
    }
  });

  const dispute = await prisma.dispute.create({
    data: {
      taskId: task6.id,
      reporterId: clientSolomon.id,
      respondentId: providerAbebe.id,
      reason: "Delayed delivery & unreachable phone",
      description: "Provider arrived 3 hours late and dropped the package at the wrong guardhouse without confirmation.",
      status: "UNDER_REVIEW",
      moderatorId: modUser.id,
      resolutionNotes: "Moderator Rahel contacted both parties to verify dropoff receipt with guardhouse."
    }
  });

  // Admin audit log demo
  await prisma.adminAuditLog.create({
    data: {
      adminId: adminUser.id,
      action: "ASSIGN_PROVIDER_LEVEL",
      targetType: "USER",
      targetId: providerDawit.id,
      reason: "Promoted to Highly Rated after completing 40+ positive errand deliveries with 4.9 average rating.",
      details: JSON.stringify({ oldLevel: "EXPERIENCED", newLevel: "HIGHLY_RATED" })
    }
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
