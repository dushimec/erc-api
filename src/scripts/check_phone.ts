
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkPhone() {
    const phone = "0798447952";
    console.log(`Checking for user with phone: ${phone}`);

    const user = await prisma.user.findFirst({
        where: {
            phone: phone,
        },
    });

    if (user) {
        console.log("Found user with this phone:", user.email, `(id: ${user.id})`);
    } else {
        console.log("No ACTIVE user found with this phone number.");
    }
}

checkPhone()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
