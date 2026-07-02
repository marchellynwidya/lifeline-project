import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories: {
    name: string;
    slug: string;
    icon?: string;
    children?: { name: string; slug: string; icon?: string }[];
  }[] = [
    {
      name: 'Vehicle',
      slug: 'vehicle',
      icon: 'car',
      children: [
        { name: 'Motorcycle', slug: 'vehicle-motorcycle', icon: 'bike' },
        { name: 'Car', slug: 'vehicle-car', icon: 'car' },
      ],
    },
    {
      name: 'Property',
      slug: 'property',
      icon: 'home',
      children: [
        { name: 'House', slug: 'property-house', icon: 'home' },
        { name: 'Apartment', slug: 'property-apartment', icon: 'building' },
      ],
    },
    {
      name: 'Document',
      slug: 'document',
      icon: 'file-text',
      children: [
        { name: 'Passport', slug: 'document-passport', icon: 'book' },
        { name: 'Driving License', slug: 'document-sim', icon: 'id-card' },
        { name: 'Vehicle Registration', slug: 'document-stnk', icon: 'file' },
      ],
    },
    {
      name: 'Electronic Device',
      slug: 'electronic-device',
      icon: 'cpu',
      children: [
        { name: 'Laptop', slug: 'device-laptop', icon: 'laptop' },
        { name: 'Phone', slug: 'device-phone', icon: 'smartphone' },
      ],
    },
    {
      name: 'Subscription',
      slug: 'subscription',
      icon: 'refresh-cw',
      children: [
        { name: 'Streaming', slug: 'subscription-streaming', icon: 'tv' },
        { name: 'Domain / Hosting', slug: 'subscription-hosting', icon: 'server' },
      ],
    },
    {
      name: 'Financial',
      slug: 'financial',
      icon: 'wallet',
      children: [
        { name: 'Insurance', slug: 'financial-insurance', icon: 'shield' },
        { name: 'Bank Account', slug: 'financial-bank-account', icon: 'landmark' },
      ],
    },
    {
      name: 'Other',
      slug: 'other',
      icon: 'more-horizontal',
    },
  ];

  for (const cat of categories) {
    const parent = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { name: cat.name, slug: cat.slug, icon: cat.icon },
    });

    if (cat.children) {
      for (const child of cat.children) {
        await prisma.category.upsert({
          where: { slug: child.slug },
          update: {},
          create: {
            name: child.name,
            slug: child.slug,
            icon: child.icon,
            parentId: parent.id,
          },
        });
      }
    }
  }

  console.log('Seed selesai: predefined categories berhasil dibuat.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
