/**
 * Script për të gjetur të gjithë përdoruesit me role ADMIN
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findAdminUsers() {
  try {
    const adminUsers = await prisma.user.findMany({
      where: {
        role: 'ADMIN'
      },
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
    console.log(`👑 TOTAL ADMIN PËRDORUES: ${adminUsers.length}`);
    console.log('═══════════════════════════════════════════════════════════════\n');

    if (adminUsers.length === 0) {
      console.log('⚠️  Nuk ka përdorues me role ADMIN në databazë.\n');
      return;
    }

    adminUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Emër: ${user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'N/A'}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active Profile: ${user.activeProfile || 'PERSONAL'}`);
      console.log(`   Kompani: ${user.company ? '✅ ' + user.company.name : '❌ N/A'}`);
      if (user.company) {
        console.log(`   Status Kompani: ${user.company.status}`);
      }
      console.log(`   Krijuar: ${new Date(user.createdAt).toLocaleString('sq-AL')}`);
      console.log('');
    });

    console.log('═══════════════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Gabim:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

findAdminUsers();

