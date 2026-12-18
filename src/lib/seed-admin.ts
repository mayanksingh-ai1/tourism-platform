import { db } from "./db";
import { hashPassword } from "./auth";

/**
 * Safe Admin Provisioning Script
 * Provisions initial SUPER_ADMIN account using environment variables with safe defaults.
 * Run via: npx tsx src/lib/seed-admin.ts
 */
async function seedAdmin() {
  const email = process.env.INITIAL_ADMIN_EMAIL || "admin@kashivindhya.com";
  const password = process.env.INITIAL_ADMIN_PASSWORD || "KashiAdmin@2026";
  const name = process.env.INITIAL_ADMIN_NAME || "KashiVindhya Chief Admin";
  const phone = process.env.INITIAL_ADMIN_PHONE || "8957798493";

  console.log(`[Admin Seed] Provisioning SUPER_ADMIN account: ${email}`);

  const passwordHash = await hashPassword(password);

  const admin = await db.user.upsert({
    where: { email },
    update: {
      name,
      role: "SUPER_ADMIN",
      passwordHash,
      phone,
      whatsappNumber: phone,
    },
    create: {
      name,
      email,
      role: "SUPER_ADMIN",
      passwordHash,
      phone,
      whatsappNumber: phone,
    },
  });

  console.log(`[Admin Seed] Successfully provisioned SUPER_ADMIN user: ${admin.email} (ID: ${admin.id})`);
}

seedAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[Admin Seed Error]:", err);
    process.exit(1);
  });
