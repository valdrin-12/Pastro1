/**
 * Script për të listuar të gjithë përdoruesit
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listAllUsers() {
  try {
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

    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log(`📊 TOTAL PËRDORUES: ${users.length}`);
    console.log('═══════════════════════════════════════════════════════════════\n');

    if (users.length === 0) {
      console.log('⚠️  Nuk ka përdorues në databazë.\n');
      return;
    }

    users.forEach((user, index) => {
      const hasCompany = user.company ? '✅' : '❌';
      const companyName = user.company ? user.company.name : 'N/A';
      const activeProfile = user.activeProfile || 'PERSONAL';
      
      console.log(`${index + 1}. ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Emër: ${user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'N/A'}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active Profile: ${activeProfile}`);
      console.log(`   Kompani: ${hasCompany} ${companyName}`);
      if (user.company) {
        console.log(`   Status Kompani: ${user.company.status}`);
      }
      console.log(`   Krijuar: ${new Date(user.createdAt).toLocaleString('sq-AL')}`);
      console.log('');
    });

    console.log('═══════════════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Gabim:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

listAllUsers();

