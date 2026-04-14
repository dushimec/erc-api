
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkUser() {
    const email = "nishimwecelia345@gmail.com";
    console.log(`Checking for user with email: ${email}`);

    const user = await prisma.user.findFirst({
        where: {
            email: email,
        },
    });

    if (user) {
        console.log("Found user:", user);
    } else {
        console.log("User NOT found with exact email.");
    }

    // Also check for any partial matches including deleted ones
    console.log("Checking for 'deleted' versions...");
    const deletedUsers = await prisma.user.findMany({
        where: {
            email: {
                contains: "nishimwecelia345@gmail.com"
            }
        }
    });
    console.log("Related records found:", deletedUsers.length);
    deletedUsers.forEach(u => console.log(`- Email: ${u.email}, Phone: ${u.phone} (isDeleted: ${u.isDeleted})`));
}

checkUser()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
