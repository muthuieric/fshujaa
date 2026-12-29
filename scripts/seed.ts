import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const database = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  try {
    if ((await database.category.count()) > 0) {
      console.log("Categories are already there, so nothing was added");
      return;
    }

    const categories = [
      {
        name: "Foundational IT Skills",
        subCategories: {
          create: [
            { name: "Computer Basics" },
            { name: "Internet & Email Use" },
            { name: "Computer Packages " },
            { name: "Others" }, // placeholder for miscellaneous foundational skills
          ],
        },
      },
      {
        name: "IT & Software",
        subCategories: {
          create: [
            { name: "Operating Systems" },
            { name: "System Development" },
            { name: "Data Security & Control" },
            { name: "Others" }, // e.g., networking, virtualization, etc.
          ],
        },
      },
      {
        name: "Programming",
        subCategories: {
          create: [
            { name: "Basic Programming" },
            { name: "Web Development" },
            { name: "Database" },
            { name: "Others" }, // mobile dev, version control, etc.
          ],
        },
      },
      {
        name: "Creative & Advanced Tech",
        subCategories: {
          create: [
            { name: "Graphic Design " },
            { name: "UI/UX" },
            { name: "Data & AI" },
            { name: "Others" }, // animation, etc.
          ],
        },
      },
    ];
    // Sequentially create each category with its subcategories
    for (const category of categories) {
      await database.category.create({
        data: {
          name: category.name,
          subCategories: category.subCategories,
        },
        include: {
          subCategories: true,
        },
      });
    }

    await database.level.createMany({
      data: [
        { name: "Beginner" },
        { name: "Intermediate" },
        { name: "Expert" },
        { name: "All levels" },
      ],
    });

    console.log("Seeding successfully");
  } catch (error) {
    console.log("Seeding failed", error);
    process.exitCode = 1;
  } finally {
    await database.$disconnect();
  }
}

main();
