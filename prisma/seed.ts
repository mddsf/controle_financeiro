import { PrismaClient, AccountType, IncomeType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'Alimentação', icon: 'utensils', color: '#ef4444' },
  { name: 'Transporte', icon: 'car', color: '#f59e0b' },
  { name: 'Moradia', icon: 'home', color: '#22c55e' },
  { name: 'Saúde', icon: 'heart-pulse', color: '#ec4899' },
  { name: 'Educação', icon: 'graduation-cap', color: '#8b5cf6' },
  { name: 'Lazer', icon: 'gamepad-2', color: '#06b6d4' },
  { name: 'Vestuário', icon: 'shirt', color: '#f97316' },
  { name: 'Serviços', icon: 'wrench', color: '#6366f1' },
  { name: 'Supermercado', icon: 'shopping-cart', color: '#10b981' },
  { name: 'Outros', icon: 'circle-ellipsis', color: '#6b7280' },
];

async function main() {
  console.log('Starting seed...');

  // Check if there's already a demo user
  const existingUser = await prisma.user.findUnique({
    where: { email: 'demo@example.com' },
  });

  if (existingUser) {
    console.log('Demo user already exists. Skipping seed.');
    return;
  }

  // Create demo user
  const user = await prisma.user.create({
    data: {
      email: 'demo@example.com',
      name: 'Usuário Demo',
      googleId: 'demo-google-id-12345',
      avatarUrl: null,
    },
  });

  console.log(`Created demo user: ${user.email}`);

  // Create demo workspace with default categories
  const workspace = await prisma.workspace.create({
    data: {
      name: 'Finanças Pessoais',
      description: 'Workspace de demonstração',
      color: '#0a2e1c',
      icon: 'wallet',
      members: {
        create: {
          userId: user.id,
          role: 'OWNER',
        },
      },
      categories: {
        create: DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          isDefault: true,
        })),
      },
    },
  });

  console.log(`Created demo workspace: ${workspace.name}`);

  // Create demo account
  const account = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'Conta Corrente Principal',
      bank: 'Banco Demo',
      accountType: AccountType.CHECKING,
      balance: new Decimal(5000),
    },
  });

  console.log(`Created demo account: ${account.name}`);

  // Create demo credit card
  const creditCard = await prisma.creditCard.create({
    data: {
      userId: user.id,
      name: 'Cartão Platinum',
      lastFourDigits: '1234',
      creditLimit: new Decimal(10000),
      availableLimit: new Decimal(8500),
      closingDay: 15,
      dueDay: 5,
      bestPurchaseDay: 15,
    },
  });

  console.log(`Created demo credit card: ${creditCard.name}`);

  // Create demo benefit card
  const benefitCard = await prisma.benefitCard.create({
    data: {
      userId: user.id,
      name: 'Vale Alimentação',
      lastFourDigits: '5678',
      monthlyRecharge: new Decimal(800),
      rechargeDay: 1,
      currentBalance: new Decimal(650.5),
    },
  });

  console.log(`Created demo benefit card: ${benefitCard.name}`);

  // Create demo income
  const income = await prisma.income.create({
    data: {
      userId: user.id,
      name: 'Salário',
      amount: new Decimal(8500),
      type: IncomeType.MONTHLY_FIXED,
      dayOfMonth: 5,
      description: 'Salário mensal',
    },
  });

  console.log(`Created demo income: ${income.name}`);

  // Create demo installment plan
  const installmentPlan = await prisma.installmentPlan.create({
    data: {
      userId: user.id,
      name: 'Crediário Magazine',
      creditLimit: new Decimal(3000),
      usedLimit: new Decimal(500),
    },
  });

  console.log(`Created demo installment plan: ${installmentPlan.name}`);

  // Create demo recurring transactions
  const categories = await prisma.category.findMany({
    where: { workspaceId: workspace.id },
  });

  const servicesCategory = categories.find((c) => c.name === 'Serviços');
  const housingCategory = categories.find((c) => c.name === 'Moradia');

  if (servicesCategory) {
    await prisma.recurringTransaction.create({
      data: {
        workspaceId: workspace.id,
        categoryId: servicesCategory.id,
        name: 'Netflix',
        amount: new Decimal(39.9),
        dueDay: 10,
        type: 'SUBSCRIPTION',
      },
    });

    await prisma.recurringTransaction.create({
      data: {
        workspaceId: workspace.id,
        categoryId: servicesCategory.id,
        name: 'Internet',
        amount: new Decimal(99.9),
        dueDay: 20,
        type: 'SERVICE',
      },
    });
  }

  if (housingCategory) {
    await prisma.recurringTransaction.create({
      data: {
        workspaceId: workspace.id,
        categoryId: housingCategory.id,
        name: 'Aluguel',
        amount: new Decimal(1500),
        dueDay: 5,
        type: 'BILL',
      },
    });
  }

  console.log('Created demo recurring transactions');

  // Create demo locations
  const locations = ['Supermercado Extra', 'Farmácia São Paulo', 'Restaurante Italiano', 'Posto Shell'];
  for (const name of locations) {
    await prisma.location.create({
      data: {
        workspaceId: workspace.id,
        name,
      },
    });
  }

  console.log('Created demo locations');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
