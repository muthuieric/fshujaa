const { PrismaClient } = require("@prisma/client");
const database = new PrismaClient();

async function main() {
  try {
    const categories = [
      {
        name: "Foundational IT Skills",
        subCategories: {
          create: [
            { name: "Computer Basics & Components" },
            { name: "Internet & Email Use" },
            { name: "Computer Packages (Word, Excel, PowerPoint)" },
            { name: "Others" }, // placeholder for miscellaneous foundational skills
          ],
        },
      },
      {
        name: "IT & Software",
        subCategories: {
          create: [
            { name: "Operating Systems & Data Representation" },
            { name: "System Development & Data Processing" },
            { name: "Data Security & Control" },
            { name: "Others" }, // e.g., networking, virtualization, etc.
          ],
        },
      },
      {
        name: "Programming",
        subCategories: {
          create: [
            { name: "Basic Programming (Python, JavaScript)" },
            { name: "Web Development (Frontend & Backend)" },
            { name: "Database" },
            { name: "Others" }, // mobile dev, version control, etc.
          ],
        },
      },
      {
        name: "Creative & Advanced Tech",
        subCategories: {
          create: [
            { name: "Graphic Design (Photoshop, Illustrator, Canva)" },
            { name: "UI/UX" },
            { name: "Data & AI (Machine Learning, Analytics)" },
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
  } finally {
    await database.$disconnect();
  }
}

main();
