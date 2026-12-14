import { PrismaClient } from "@prisma/client";
import { ROLE_PERMISSIONS, PERMISSIONS } from "../src/lib/rbac.ts";
const db = new PrismaClient();
async function main() {
  await db.membershipPlan.upsert({ where: { code: "LIFETIME_100" }, update: {}, create: { code: "LIFETIME_100", amountMinor: 10000, currency: "KES" } });
  for (const k of PERMISSIONS) await db.permission.upsert({ where: { key: k }, update: {}, create: { key: k } });
  for (const [name, perms] of Object.entries(ROLE_PERMISSIONS))
    await db.role.upsert({ where: { name }, update: { permissions: { set: perms.map((key) => ({ key })) } }, create: { name, permissions: { connect: perms.map((key) => ({ key })) } } });
  console.log("seeded");
}
main().then(() => db.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
