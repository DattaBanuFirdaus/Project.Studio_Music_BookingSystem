
import "dotenv/config";

import * as bcrypt from "bcrypt";

import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const adminName = process.env.ADMIN_NAME;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const databaseUrl = process.env.DATABASE_URL;

  if (!adminName || !adminEmail || !adminPassword || !databaseUrl) {
    throw new Error(
      "Admin or database environment variables are missing",
    );
  }

  const adapter = new PrismaPg({
    connectionString: databaseUrl,
  });

  const prisma = new PrismaClient({ adapter });

  try {
    const hashedPassword = await bcrypt.hash(
      adminPassword,
      10,
    );

    const existingAdmin = await prisma.user.findUnique({
      where: {
        email: adminEmail,
      },
    });

    if (existingAdmin) {
      await prisma.user.update({
        where: {
          email: adminEmail,
        },
        data: {
          name: adminName,
          password: hashedPassword,
          role: "ADMIN",
        },
      });

      console.log("Admin account updated successfully");
    } else {
      await prisma.user.create({
        data: {
          name: adminName,
          email: adminEmail,
          password: hashedPassword,
          role: "ADMIN",
        },
      });

      console.log("Admin account created successfully");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Admin seed failed:", error);
  process.exitCode = 1;
});
