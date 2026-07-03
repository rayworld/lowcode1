import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@lowcode.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@lowcode.com',
      password: adminPassword,
      role: 'super_admin',
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Create a demo application
  const app = await prisma.application.upsert({
    where: { id: 'demo-app' },
    update: {},
    create: {
      id: 'demo-app',
      userId: admin.id,
      name: 'Demo Application',
      description: 'A sample application to showcase the platform',
    },
  });
  console.log(`Created demo app: ${app.name}`);

  // Create demo entities
  const userEntity = await prisma.entity.create({
    data: {
      applicationId: app.id,
      name: 'User',
      tableName: 'users',
      description: 'System users',
      fields: {
        create: [
          { name: 'name', type: 'string', label: '姓名', required: true },
          { name: 'email', type: 'string', label: '邮箱', required: true, unique: true },
          { name: 'age', type: 'number', label: '年龄' },
          { name: 'status', type: 'enum', label: '状态', enumValues: ['active', 'inactive', 'suspended'] },
        ],
      },
    },
  });

  const orderEntity = await prisma.entity.create({
    data: {
      applicationId: app.id,
      name: 'Order',
      tableName: 'orders',
      description: 'Customer orders',
      fields: {
        create: [
          { name: 'title', type: 'string', label: '订单标题', required: true },
          { name: 'amount', type: 'number', label: '金额', required: true },
          { name: 'status', type: 'enum', label: '状态', enumValues: ['pending', 'paid', 'shipped', 'delivered'] },
        ],
      },
    },
  });

  console.log(`Created ${2} demo entities`);

  // Create a demo page
  await prisma.page.create({
    data: {
      applicationId: app.id,
      name: 'Home',
      path: '/home',
      type: 'page',
      config: {
        rootId: 'root-1',
        nodes: {
          'root-1': {
            id: 'root-1',
            type: 'container',
            props: { className: 'p-6' },
            children: [],
            parentId: null,
          },
        },
        metadata: { title: 'Home Page', width: 1440 },
      },
    },
  });

  // Create demo roles
  await prisma.role.createMany({
    data: [
      {
        applicationId: app.id,
        name: 'Admin',
        description: 'Full access',
        permissions: { pages: ['*'], actions: ['*'], dataScopes: { '*': 'all' } },
        isSystem: true,
      },
      {
        applicationId: app.id,
        name: 'Viewer',
        description: 'Read-only access',
        permissions: { pages: ['*'], actions: ['view'], dataScopes: { '*': 'own' } },
        isSystem: true,
      },
    ],
  });

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
