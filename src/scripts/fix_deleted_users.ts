
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function fixDeletedUsers() {
    console.log("Starting fix for soft-deleted users...");

    try {
        // 1. Find all users who are marked as deleted
        const deletedUsers = await prisma.user.findMany({
            where: {
                isDeleted: true,
            },
        });

        console.log(`Found ${deletedUsers.length} deleted users.`);

        let fixedCount = 0;

        for (const user of deletedUsers) {
            // Check if email is already fixed
            if (!user.email.startsWith("deleted_")) {
                const timestamp = Date.now();
                const newEmail = `deleted_${timestamp}_${user.email}`;

                let updateData: any = {
                    email: newEmail,
                };

                // Also fix phone if it exists and isn't fixed
                if (user.phone && !user.phone.startsWith("deleted_")) {
                    updateData.phone = `deleted_${timestamp}_${user.phone}`;
                }

                await prisma.user.update({
                    where: { id: user.id },
                    data: updateData,
                });

                console.log(`Fixed user: ${user.email} -> ${newEmail}`);
                fixedCount++;
            }
        }

        console.log(`Successfully fixed ${fixedCount} users.`);
    } catch (error) {
        console.error("Error fixing deleted users:", error);
    } finally {
        await prisma.$disconnect();
    }
}

fixDeletedUsers();
