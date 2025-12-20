#!/usr/bin/env node

/**
 * Script për të kërkuar të dhëna nga databaza
 * Përdorimi: node query-db.js <komanda> [argumente]
 * 
 * Komandat:
 *   users              - Listo të gjithë përdoruesit
 *   user <email>       - Shfaq detajet e një përdoruesi
 *   companies          - Listo të gjithë kompanitë
 *   company <id>       - Shfaq detajet e një kompanie
 *   stats              - Statistikat e përgjithshme
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const command = process.argv[2];
const arg = process.argv[3];

async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          status: true
        }
      }
    }
  });

  console.log(`\n📊 TOTAL PËRDORUES: ${users.length}\n`);
  users.forEach((user, i) => {
    const hasCompany = user.company ? '✅' : '❌';
    console.log(`${i + 1}. ${user.email} | ${user.role} | ${hasCompany} ${user.company?.name || 'N/A'}`);
  });
  console.log('');
}

async function getUserByEmail(email) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      company: {
        include: {
          subscription: true,
          companyCities: { include: { city: true } },
          companyServices: { include: { service: true } }
        }
      }
    }
  });

  if (!user) {
    console.log(`❌ Përdoruesi me email ${email} nuk u gjet!`);
    return;
  }

  console.log(`\n👤 ${user.email}`);
  console.log(`   ID: ${user.id}`);
  console.log(`   Emër: ${user.fullName || 'N/A'}`);
  console.log(`   Role: ${user.role}`);
  console.log(`   Active Profile: ${user.activeProfile || 'PERSONAL'}`);
  console.log(`   Kompani: ${user.company ? '✅ ' + user.company.name : '❌ N/A'}`);
  if (user.company) {
    console.log(`   Status: ${user.company.status}`);
    if (user.company.subscription) {
      console.log(`   Subscription: ${user.company.subscription.status} (${user.company.subscription.plan})`);
    }
  }
  console.log('');
}

async function listCompanies() {
  const companies = await prisma.company.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          email: true,
          fullName: true
        }
      },
      subscription: true
    }
  });

  console.log(`\n🏢 TOTAL KOMPANI: ${companies.length}\n`);
  companies.forEach((company, i) => {
    const hasSub = company.subscription ? '💳' : '⚠️';
    console.log(`${i + 1}. ${company.name} | ${company.status} | ${company.user.email} | ${hasSub}`);
  });
  console.log('');
}

async function getCompanyById(id) {
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      user: true,
      subscription: true,
      companyCities: { include: { city: true } },
      companyServices: { include: { service: true } }
    }
  });

  if (!company) {
    console.log(`❌ Kompania me ID ${id} nuk u gjet!`);
    return;
  }

  console.log(`\n🏢 ${company.name}`);
  console.log(`   ID: ${company.id}`);
  console.log(`   User: ${company.user.email}`);
  console.log(`   Status: ${company.status}`);
  console.log(`   Telefon: ${company.phone}`);
  if (company.subscription) {
    console.log(`   Subscription: ${company.subscription.status} (${company.subscription.plan})`);
  }
  if (company.companyCities.length > 0) {
    console.log(`   Qytete: ${company.companyCities.map(cc => cc.city.name).join(', ')}`);
  }
  if (company.companyServices.length > 0) {
    console.log(`   Shërbime: ${company.companyServices.length}`);
  }
  console.log('');
}

async function showStats() {
  const [users, companies, subscriptions, usersWithCompany] = await Promise.all([
    prisma.user.count(),
    prisma.company.count(),
    prisma.subscription.count(),
    prisma.user.count({ where: { company: { isNot: null } } })
  ]);

  const companiesByStatus = await prisma.company.groupBy({
    by: ['status'],
    _count: true
  });

  console.log('\n📊 STATISTIKAT E DATABAZËS\n');
  console.log(`👤 Total Përdorues: ${users}`);
  console.log(`   - Me kompani: ${usersWithCompany}`);
  console.log(`   - Pa kompani: ${users - usersWithCompany}`);
  console.log(`\n🏢 Total Kompani: ${companies}`);
  companiesByStatus.forEach(s => {
    console.log(`   - ${s.status}: ${s._count}`);
  });
  console.log(`\n💳 Total Subscription: ${subscriptions}`);
  console.log('');
}

async function main() {
  try {
    switch (command) {
      case 'users':
        await listUsers();
        break;
      case 'user':
        if (!arg) {
          console.log('❌ Ju lutemi jepni email-in: node query-db.js user <email>');
          process.exit(1);
        }
        await getUserByEmail(arg);
        break;
      case 'companies':
        await listCompanies();
        break;
      case 'company':
        if (!arg) {
          console.log('❌ Ju lutemi jepni ID-në: node query-db.js company <id>');
          process.exit(1);
        }
        await getCompanyById(arg);
        break;
      case 'stats':
        await showStats();
        break;
      default:
        console.log(`
📋 Përdorimi: node query-db.js <komanda> [argumente]

Komandat:
  users              - Listo të gjithë përdoruesit
  user <email>       - Shfaq detajet e një përdoruesi
  companies          - Listo të gjithë kompanitë
  company <id>       - Shfaq detajet e një kompanie
  stats              - Statistikat e përgjithshme

Shembuj:
  node query-db.js users
  node query-db.js user valdrin3@gmail.com
  node query-db.js companies
  node query-db.js stats
        `);
    }
  } catch (error) {
    console.error('❌ Gabim:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();

