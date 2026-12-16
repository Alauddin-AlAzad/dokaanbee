/**
 * Create (or update) the first super admin from env vars. Nothing is hard-coded.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' ADMIN_NAME='Azad' npm run db:seed
 *
 * Optional: SEED_DEMO_SHOP=1 also makes a demo shop owner (demo@dokanbee.local) with
 * DEMO_PASSWORD, demo Facebook/Instagram accounts and three products, for trying things locally.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Dokanbee Admin";
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD to create the super admin.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");

  const passwordHash = await bcrypt.hash(password, 12);
  await db.user.upsert({
    where: { email },
    create: { email, name, passwordHash, role: "SUPER_ADMIN" },
    update: { name, passwordHash, role: "SUPER_ADMIN", status: "ACTIVE" },
  });
  console.log(`Super admin ready: ${email}`);

  if (process.env.SEED_DEMO_SHOP === "1") {
    const demoPassword = process.env.DEMO_PASSWORD;
    if (!demoPassword || demoPassword.length < 8) throw new Error("Set DEMO_PASSWORD (8+ characters) with SEED_DEMO_SHOP=1.");
    const owner = await db.user.upsert({
      where: { email: "demo@dokanbee.local" },
      create: {
        email: "demo@dokanbee.local",
        name: "ডেমো দোকানদার",
        passwordHash: await bcrypt.hash(demoPassword, 12),
        shop: { create: { name: "রুমার শাড়িঘর", slug: "rumar-sharighor", tagline: "নতুন জামদানি এসেছে", published: true } },
      },
      update: {},
      include: { shop: true },
    });
    const shopId = owner.shop!.id;
    for (const platform of ["FACEBOOK", "INSTAGRAM"] as const) {
      await db.socialAccount.upsert({
        where: { shopId_platform_externalId: { shopId, platform, externalId: `demo-${platform.toLowerCase()}` } },
        create: { shopId, platform, externalId: `demo-${platform.toLowerCase()}`, name: `রুমার শাড়িঘর (ডেমো ${platform === "FACEBOOK" ? "পেজ" : "Instagram"})`, isDemo: true },
        update: {},
      });
    }
    if ((await db.product.count({ where: { shopId } })) === 0) {
      await db.product.createMany({
        data: [
          { shopId, name: "জামদানি", price: 2450, sortOrder: 0 },
          { shopId, name: "সুতি শাড়ি", price: 1200, sortOrder: 1 },
          { shopId, name: "থ্রি-পিস", price: 1850, sortOrder: 2 },
        ],
      });
    }
    console.log("Demo shop ready: demo@dokanbee.local, /s/rumar-sharighor");
  }
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
