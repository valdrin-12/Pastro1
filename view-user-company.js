/**
 * Script për të parë userin dhe kompaninë në databazë
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function viewUserAndCompany() {
  try {
    console.log('\n👤 Duke kërkuar përdoruesit e fundit...\n');
    
    // Merr 5 përdoruesit e fundit
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        company: {
          include: {
            subscription: true,
            companyCities: {
              include: {
                city: true
              }
            },
            companyServices: {
              include: {
                service: true
              }
            }
          }
        }
      }
    });

    console.log('═══════════════════════════════════════════════════════════════');
    console.log(`📊 Total përdorues të gjetur: ${users.length}`);
    console.log('═══════════════════════════════════════════════════════════════\n');

    users.forEach((user, index) => {
      console.log(`\n${'─'.repeat(65)}`);
      console.log(`👤 Përdoruesi #${index + 1}`);
      console.log(`${'─'.repeat(65)}`);
      console.log(`   ID:           ${user.id}`);
      console.log(`   Email:        ${user.email}`);
      console.log(`   Emër:         ${user.firstName || '-'} ${user.lastName || ''}`);
      console.log(`   Emër i plotë: ${user.fullName || '-'}`);
      console.log(`   Role:         ${user.role}`);
      console.log(`   Active Profile: ${user.activeProfile || 'PERSONAL'}`);
      console.log(`   Company Name: ${user.companyName || 'N/A'}`);
      console.log(`   Krijuar:      ${new Date(user.createdAt).toLocaleString('sq-AL')}`);
      console.log(`   Përditësuar:  ${new Date(user.updatedAt).toLocaleString('sq-AL')}`);

      if (user.company) {
        console.log(`\n   🏢 KOMPANIA:`);
        console.log(`   ${'─'.repeat(63)}`);
        console.log(`      ID:          ${user.company.id}`);
        console.log(`      Emër:        ${user.company.name}`);
        console.log(`      Telefon:     ${user.company.phone}`);
        console.log(`      Status:      ${user.company.status}`);
        console.log(`      Aktive:      ${user.company.isActive ? 'Po' : 'Jo'}`);
        console.log(`      Përshkrim:   ${user.company.description || 'N/A'}`);
        console.log(`      Krijuar:     ${new Date(user.company.createdAt).toLocaleString('sq-AL')}`);

        // Subscription
        if (user.company.subscription) {
          console.log(`\n      💳 SUBSCRIPTION:`);
          console.log(`      ${'─'.repeat(61)}`);
          console.log(`         ID:           ${user.company.subscription.id}`);
          console.log(`         Plan:         ${user.company.subscription.plan}`);
          console.log(`         Shumë:        ${user.company.subscription.amount}€`);
          console.log(`         Status:       ${user.company.subscription.status}`);
          console.log(`         Filluar:      ${new Date(user.company.subscription.startDate).toLocaleString('sq-AL')}`);
          console.log(`         Skadon:       ${new Date(user.company.subscription.expiresAt).toLocaleString('sq-AL')}`);
          console.log(`         Metodë pagese: ${user.company.subscription.paymentMethod || 'N/A'}`);
          if (user.company.subscription.cardLast4) {
            console.log(`         Kartë:        ****${user.company.subscription.cardLast4}`);
          }
        } else {
          console.log(`\n      ⚠️  Nuk ka subscription`);
        }

        // Qytetet
        if (user.company.companyCities.length > 0) {
          console.log(`\n      🏙️  QYTETET (${user.company.companyCities.length}):`);
          console.log(`      ${'─'.repeat(61)}`);
          user.company.companyCities.forEach((cc, idx) => {
            console.log(`         ${idx + 1}. ${cc.city.name}`);
          });
        }

        // Shërbimet
        if (user.company.companyServices.length > 0) {
          console.log(`\n      🔧 SHËRBIMET (${user.company.companyServices.length}):`);
          console.log(`      ${'─'.repeat(61)}`);
          user.company.companyServices.forEach((cs, idx) => {
            console.log(`         ${idx + 1}. ${cs.service.name} - ${cs.price}€`);
          });
        }
      } else {
        console.log(`\n   ⚠️  Nuk ka kompani të regjistruar`);
      }
    });

    console.log(`\n${'═'.repeat(65)}\n`);

  } catch (error) {
    console.error('❌ Gabim:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ekzekuto
viewUserAndCompany();

