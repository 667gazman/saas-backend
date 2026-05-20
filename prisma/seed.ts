import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Running seed...');

  const merchant = await prisma.merchant.upsert({
    where: { email: 'demo@merchant.com' },
    update: {},
    create: {
      name: 'Demo Merchant',
      email: 'demo@merchant.com',
      phone: '123456789',
      address: '123 Demo St',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      merchantId: merchant.id,
      email: 'admin@demo.com',
      password: 'password',
    },
  });

  await prisma.product.createMany({
    data: [
      { merchantId: merchant.id, name: 'Seed Product 1', price: 9.99, stock: 100 },
      { merchantId: merchant.id, name: 'Seed Product 2', price: 19.99, stock: 50 },
    ],
    skipDuplicates: true,
  });

  console.log('Seed finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
