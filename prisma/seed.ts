import { PrismaClient, Role, MembershipStatus, ServiceType, EventType, ContributionType, PaymentMethod, RequestStatus, AssetCategory, AssetType, Language } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('celia123', 10);

  // ======================
  // 1. USERS (Admin + Member + Pastor)
  // ======================

  const admin = await prisma.user.upsert({
    where: { email: 'nishimwecelie@gmail.com' },
    update: {},
    create: {
      email: 'nishimwecelie@gmail.com',
      phone: '250789356233',
      password,
      firstName: 'Celia',
      lastName: 'Nishimwe',
      role: Role.ADMIN,
      isVerified: true,
      isEmailVerified: true,
      status: MembershipStatus.ACTIVE,
      language: Language.EN,
    },
  });

  const pastor = await prisma.user.upsert({
    where: { email: 'pastorjohn@example.com' },
    update: {},
    create: {
      email: 'pastorjohn@example.com',
      phone: '250780000001',
      password,
      firstName: 'John',
      lastName: 'Shepherd',
      role: Role.PASTOR,
      isVerified: true,
      isEmailVerified: true,
      status: MembershipStatus.ACTIVE,
      language: Language.EN,
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: 'dushime515@gmail.com' },
    update: {},
    create: {
      email: 'dushime515@gmail.com',
      phone: '250725047026',
      password,
      firstName: 'Muhire',
      lastName: 'Eric',
      role: Role.ADMIN,
      isVerified: true,
      isEmailVerified: true,
      status: MembershipStatus.BAPTIZED,
      language: Language.EN,
    },
  });

  // ======================
  // 2. MEMBERS (Standalone profile model)
  // ======================

  await prisma.member.upsert({
    where: { id: 'member-eric-001' },
    update: {},
    create: {
      id: 'member-eric-001',
      names: 'Muhire Eric',
      email: 'dushime515@gmail.com',
      phoneNumber: '250725047026',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'Male',
      maritalStatus: 'Single',
      nationality: 'Rwanda',
      occupation: 'Software Engineer',
      address: 'Kigali, KG 5 Ave',
      baptismDate: new Date('2020-06-15'),
      confirmationDate: new Date('2021-03-22'),
      dateJoined: new Date('2019-08-10'),
      spiritualMaturity: 'Active',
      ministryPreferences: ['choir', 'ushering'],
    },
  });

  // ======================
  // 3. ASSETS (Profile images)
  // ======================

  const adminAvatar = await prisma.asset.upsert({
    where: { publicId: 'admin-avatar-001' },
    update: {},
    create: {
      url: 'https://example.com/avatars/admin.jpg',
      type: AssetType.IMAGE,
      category: AssetCategory.PROFILE_IMAGE,
      publicId: 'admin-avatar-001',
      userId: admin.id,
    },
  });

  const memberAvatar = await prisma.asset.upsert({
    where: { publicId: 'member-avatar-001' },
    update: {},
    create: {
      url: 'https://example.com/avatars/member.jpg',
      type: AssetType.IMAGE,
      category: AssetCategory.PROFILE_IMAGE,
      publicId: 'member-avatar-001',
      userId: memberUser.id,
    },
  });

  // Update backend references
  await prisma.user.update({
    where: { id: admin.id },
    data: { avatarUrl: adminAvatar.url, profileImageId: adminAvatar.id },
  });

  await prisma.user.update({
    where: { id: memberUser.id },
    data: { avatarUrl: memberAvatar.url, profileImageId: memberAvatar.id },
  });

  // ======================
  // 4. SERVICES
  // ======================

  const sundayService = await prisma.service.upsert({
    where: { id: 'service-sunday-001' },
    update: {},
    create: {
      id: 'service-sunday-001',
      title: 'Sunday Morning Worship',
      serviceType: ServiceType.SUNDAY_SERVICE,
      date: new Date(),
      location: 'Main Sanctuary',
      preacherId: pastor.id,
      choirLeaderId: admin.id,
      startTime: new Date(new Date().setHours(9, 0, 0, 0)),
      endTime: new Date(new Date().setHours(11, 30, 0, 0)),
      attendanceCount: 2,
    },
  });

  // ======================
  // 5. ATTENDANCE
  // ======================

  await prisma.attendance.upsert({
    where: {
      serviceId_memberId: {
        serviceId: sundayService.id,
        memberId: memberUser.id,
      },
    },
    update: {},
    create: {
      serviceId: sundayService.id,
      memberId: memberUser.id,
      method: 'qr_code',
    },
  });

  // ======================
  // 6. SERMONS
  // ======================

  const sermon1 = await prisma.sermon.upsert({
    where: { id: 'sermon-001' },
    update: {},
    create: {
      id: 'sermon-001',
      title: 'The Power of Faith',
      preacherId: pastor.id,
      serviceId: sundayService.id,
      theme: 'Faith and Works',
      scripture: 'James 2:14-26',
      audioUrl: 'https://example.com/sermons/faith.mp3',
      videoUrl: 'https://example.com/sermons/faith.mp4',
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
      tags: 'faith,works,james',
    },
  });

  // ======================
  // 7. EVENTS
  // ======================

  const conferenceEvent = await prisma.event.upsert({
    where: { id: 'event-conf-001' },
    update: {},
    create: {
      id: 'event-conf-001',
      title: 'Annual Church Conference',
      eventType: EventType.CONFERENCE,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      location: 'Kigali Conference Center',
      organizerId: admin.id,
    },
  });

  // ======================
  // 8. EVENT REGISTRATIONS
  // ======================

  await prisma.eventRegistration.upsert({
    where: {
      eventId_userId: {
        eventId: conferenceEvent.id,
        userId: memberUser.id,
      },
    },
    update: {},
    create: {
      eventId: conferenceEvent.id,
      userId: memberUser.id,
    },
  });

  // ======================
  // 9. CONTRIBUTIONS
  // ======================

  await prisma.contribution.upsert({
    where: { id: 'contrib-001' },
    update: {},
    create: {
      id: 'contrib-001',
      memberId: memberUser.id,
      amount: 10000,
      contributionType: ContributionType.TITHE,
      paymentMethod: PaymentMethod.MOBILE_MONEY,
      transactionId: 'TXN123456',
      verified: true,
      verifiedById: admin.id,
    },
  });

  // ======================
  // 10. MEDIA
  // ======================

  await prisma.media.create({
    data: {
      title: 'Sermon Recording',
      url: sermon1.audioUrl!,
      type: AssetType.VIDEO, // AUDIO not in enum, using VIDEO for recording
      userId: admin.id,
      sermonId: sermon1.id,
    },
  });

  // ======================
  // 11. NOTIFICATIONS
  // ======================

  await prisma.notification.createMany({
    data: [
      {
        recipientId: memberUser.id,
        title: 'Welcome!',
        message: 'Welcome to the Church Management System!',
        type: 'email',
        read: false,
      },
    ],
    skipDuplicates: true,
  });

  // ======================
  // 12. MESSAGES
  // ======================

  await prisma.message.createMany({
    data: [
      {
        senderId: admin.id,
        receiverId: memberUser.id,
        content: 'Hello, welcome to our church family!',
      },
    ],
    skipDuplicates: true,
  });

  // ======================
  // 13. PRAYER REQUESTS
  // ======================

  await prisma.prayerRequest.createMany({
    data: [
      {
        memberId: memberUser.id,
        request: 'Pray for my family’s health.',
        isPrivate: false,
      },
    ],
    skipDuplicates: true,
  });

  // ======================
  // 14. COUNSELING APPOINTMENTS
  // ======================

  await prisma.counselingAppointment.createMany({
    data: [
      {
        memberId: memberUser.id,
        pastorId: pastor.id,
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        duration: 60,
        purpose: 'Spiritual Guidance',
        status: RequestStatus.PENDING,
      },
    ],
    skipDuplicates: true,
  });

  // ======================
  // 15. MARRIAGE & BAPTISM REQUESTS
  // ======================

  await prisma.marriageRequest.create({
    data: {
      brideName: 'Jane Doe',
      groomName: 'John Smith',
      bridePhone: '250788888888',
      groomPhone: '250789999999',
      weddingDate: new Date('2025-12-20'),
      location: 'Church Main Hall',
      witness1Name: 'Alice Brown',
      witness1Phone: '250787777777',
      witness2Name: 'Bob Green',
      witness2Phone: '250786666666',
      documentsSubmitted: ['ID'],
      requesterId: memberUser.id,
    },
  });

  await prisma.baptismRequest.create({
    data: {
      childName: 'Baby Muhire',
      dateOfBirth: new Date('2024-10-01'),
      requesterName: 'Muhire Eric',
      requesterPhone: '250725047026',
      requesterEmail: 'dushime515@gmail.com',
      requesterId: memberUser.id,
      status: RequestStatus.APPROVED,
      approvedById: pastor.id,
      approvedAt: new Date(),
      scheduledDate: new Date('2025-06-15'),
      certificateUrl: 'https://example.com/certs/baby-muhire.pdf',
    },
  });

  console.log('✅ Seed data created/updated successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });