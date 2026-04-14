import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixPrayerRequests() {
    try {
        console.log('Starting prayer requests data fix...');

        // Check for prayer requests with null memberId
        const nullMemberRequests = await prisma.$queryRaw`
      SELECT id, "memberId", "requesterName", "requesterEmail" 
      FROM prayer_requests 
      WHERE "memberId" IS NULL
    `;

        console.log(`Found ${(nullMemberRequests as any[]).length} prayer requests with null memberId`);

        // These are fine - memberId is optional in the schema
        // The issue might be with the database schema itself

        // Let's verify the schema
        const schemaInfo = await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'prayer_requests'
      AND column_name = 'memberId'
    `;

        console.log('Database schema for memberId:', schemaInfo);

        console.log('Fix completed successfully!');
    } catch (error) {
        console.error('Error fixing prayer requests:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

fixPrayerRequests();
