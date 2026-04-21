const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const badges = [
  { key: "first_thesis", name: "First Thesis", icon: "🏅", xpReward: 50, description: "Completed your first thesis project" },
  { key: "reference_king", name: "Reference King", icon: "📚", xpReward: 30, description: "Added 10+ references to a project" },
  { key: "speed_writer", name: "Speed Writer", icon: "⚡", xpReward: 40, description: "Generated 5 sections in one day" },
  { key: "scholar_level_5", name: "5-Star Scholar", icon: "⭐", xpReward: 100, description: "Reached Level 5 Scholar rank" },
  { key: "humanizer", name: "Humanizer", icon: "🧠", xpReward: 25, description: "Used the humanize tool 3 times" },
  { key: "early_bird", name: "Early Bird", icon: "🌅", xpReward: 20, description: "First login of the day" },
];

async function main() {
  console.log("Seeding badges...");
  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { key: badge.key },
      create: badge,
      update: badge,
    });
    console.log(`  ✓ ${badge.name}`);
  }
  console.log("Done!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
