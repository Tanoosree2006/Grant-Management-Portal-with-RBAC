const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function upsertUser({ email, name, role }) {
  const password = await bcrypt.hash('password123', 12);

  return prisma.user.upsert({
    where: { email },
    update: { name, role },
    create: { email, name, role, password },
  });
}

async function main() {
  const admin = await upsertUser({
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'ADMIN',
  });

  const grantor = await upsertUser({
    email: 'grantor@example.com',
    name: 'Grantor User',
    role: 'GRANTOR',
  });

  const grantee = await upsertUser({
    email: 'grantee@example.com',
    name: 'Grantee User',
    role: 'GRANTEE',
  });

  let grant = await prisma.grant.findFirst({
    where: {
      title: 'Education Grant',
      ownerId: grantor.id,
    },
  });

  if (!grant) {
    grant = await prisma.grant.create({
      data: {
        title: 'Education Grant',
        description: 'Grant for student education support',
        amount: 50000,
        deadline: new Date('2026-12-31'),
        ownerId: grantor.id,
      },
    });
  }

  console.log('Seed completed');
  console.table([
    { email: admin.email, role: admin.role, password: 'password123' },
    { email: grantor.email, role: grantor.role, password: 'password123' },
    { email: grantee.email, role: grantee.role, password: 'password123' },
  ]);
  console.log(`Sample grant: ${grant.title} (${grant.id})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
