/**
 * Test Script për API Endpoints
 * 
 * Ky skript teston të gjitha API-t e reja:
 * 1. Regjistrimi i userit
 * 2. Regjistrimi i kompanisë
 * 3. Subscription/Payment
 * 4. Switch Profile
 */

const API_BASE_URL = 'http://localhost:3000';

// Colors për terminal
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testAPI(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json();

    return {
      success: response.ok,
      status: response.status,
      data
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function runTests() {
  log('\n🧪 Duke filluar testet e API endpoints...\n', 'cyan');

  let userId = null;
  let companyId = null;
  let subscriptionId = null;

  // Test 1: Regjistrimi i Userit
  log('📝 Test 1: Regjistrimi i Userit', 'blue');
  log('─────────────────────────────────────────', 'blue');
  
  const testUser = {
    firstName: 'Test',
    lastName: 'User',
    email: `test-${Date.now()}@example.com`,
    password: 'test123456'
  };

  const userResult = await testAPI('/api/auth/register-user', 'POST', testUser);
  
  if (userResult.success) {
    log('✅ User u regjistrua me sukses!', 'green');
    log(`   User ID: ${userResult.data.user.id}`, 'green');
    log(`   Email: ${userResult.data.user.email}`, 'green');
    log(`   Role: ${userResult.data.user.role}`, 'green');
    userId = userResult.data.user.id;
  } else {
    log(`❌ Gabim: ${userResult.error || userResult.data?.error}`, 'red');
    log(`   Status: ${userResult.status}`, 'red');
    return;
  }

  // Test 2: Merr qytete për regjistrimin e kompanisë
  log('\n🏙️  Test 2: Marrja e qyteteve', 'blue');
  log('─────────────────────────────────────────', 'blue');
  
  const citiesResult = await testAPI('/api/cities');
  
  // API-ja kthen { success: true, cities: [...] }
  const cities = citiesResult.data?.cities || citiesResult.data || [];
  
  if (citiesResult.success && cities.length > 0) {
    log(`✅ U gjetën ${cities.length} qytete`, 'green');
    const cityIds = cities.slice(0, 2).map(c => c.id);
    log(`   Qytetet e përdorura: ${cities.slice(0, 2).map(c => c.name).join(', ')}`, 'green');
    
    // Test 3: Merr shërbime
    log('\n🔧 Test 3: Marrja e shërbimeve', 'blue');
    log('─────────────────────────────────────────', 'blue');
    
    const servicesResult = await testAPI('/api/services');
    
    // API-ja mund të kthejë array direkt ose objekt me services
    const services = servicesResult.data?.services || servicesResult.data || [];
    
    if (servicesResult.success && services.length > 0) {
      log(`✅ U gjetën ${services.length} shërbime`, 'green');
      const serviceIds = services.slice(0, 2).map(s => s.id);
      log(`   Shërbimet e përdorura: ${services.slice(0, 2).map(s => s.name).join(', ')}`, 'green');
      
      // Test 4: Regjistrimi i Kompanisë
      log('\n🏢 Test 4: Regjistrimi i Kompanisë', 'blue');
      log('─────────────────────────────────────────', 'blue');
      
      const testCompany = {
        userId: userId,
        companyName: `Test Company ${Date.now()}`,
        phone: '+38344123456',
        description: 'Kompani test për pastrim',
        cities: cityIds,
        services: [
          { serviceId: serviceIds[0], price: 50.00 },
          { serviceId: serviceIds[1], price: 75.00 }
        ]
      };

      const companyResult = await testAPI('/api/auth/register', 'POST', testCompany);
      
      if (companyResult.success) {
        log('✅ Kompania u regjistrua me sukses!', 'green');
        log(`   Company ID: ${companyResult.data.userId}`, 'green');
        
        // Merr detajet e kompanisë - API-ja mund të kthejë array ose objekt
        const companyDetails = await testAPI(`/api/companies?userId=${userId}`);
        const companies = companyDetails.data?.companies || companyDetails.data || [];
        if (companyDetails.success && companies.length > 0) {
          companyId = companies[0].id;
          log(`   Company ID (nga API): ${companyId}`, 'green');
        } else {
          // Nëse nuk gjejmë nga API, përpiqemi të marrim nga user object
          log('   ⚠️  Duke kërkuar company ID nga user object...', 'yellow');
        }
      } else {
        log(`❌ Gabim: ${companyResult.error || companyResult.data?.error}`, 'red');
        log(`   Status: ${companyResult.status}`, 'red');
        return;
      }

      // Test 5: Subscription/Payment
      log('\n💳 Test 5: Krijo Subscription/Payment', 'blue');
      log('─────────────────────────────────────────', 'blue');
      
      if (companyId) {
        const subscriptionData = {
          companyId: companyId,
          amount: 5.00,
          paymentMethod: 'credit_card',
          cardLast4: '1234',
          plan: 'MONTHLY'
        };

        const subscriptionResult = await testAPI('/api/company/subscription', 'POST', subscriptionData);
        
        if (subscriptionResult.success) {
          log('✅ Subscription u krijua me sukses!', 'green');
          log(`   Subscription ID: ${subscriptionResult.data.subscription.id}`, 'green');
          log(`   Plan: ${subscriptionResult.data.subscription.plan}`, 'green');
          log(`   Amount: ${subscriptionResult.data.subscription.amount}€`, 'green');
          log(`   Status: ${subscriptionResult.data.subscription.status}`, 'green');
          log(`   Expires At: ${new Date(subscriptionResult.data.subscription.expiresAt).toLocaleString()}`, 'green');
          subscriptionId = subscriptionResult.data.subscription.id;
        } else {
          log(`❌ Gabim: ${subscriptionResult.error || subscriptionResult.data?.error}`, 'red');
          log(`   Status: ${subscriptionResult.status}`, 'red');
        }
      } else {
        log('⚠️  Company ID nuk u gjet, duke kaluar testin e subscription', 'yellow');
      }

      // Test 6: Merr Subscription
      log('\n📋 Test 6: Merr Subscription', 'blue');
      log('─────────────────────────────────────────', 'blue');
      
      if (companyId) {
        const getSubscriptionResult = await testAPI(`/api/company/subscription?companyId=${companyId}`);
        
        if (getSubscriptionResult.success) {
          if (getSubscriptionResult.data.subscription) {
            log('✅ Subscription u gjet!', 'green');
            log(`   Status: ${getSubscriptionResult.data.subscription.status}`, 'green');
            log(`   Expires At: ${new Date(getSubscriptionResult.data.subscription.expiresAt).toLocaleString()}`, 'green');
          } else {
            log('⚠️  Nuk ka subscription për këtë kompani', 'yellow');
          }
        } else {
          log(`❌ Gabim: ${getSubscriptionResult.error || getSubscriptionResult.data?.error}`, 'red');
        }
      }

      // Test 7: Switch Profile - PERSONAL
      log('\n🔄 Test 7: Switch Profile në PERSONAL', 'blue');
      log('─────────────────────────────────────────', 'blue');
      
      const switchPersonalResult = await testAPI('/api/user/switch-profile', 'POST', {
        userId: userId,
        profile: 'PERSONAL'
      });
      
      if (switchPersonalResult.success) {
        log('✅ Profil u ndryshua në PERSONAL!', 'green');
        log(`   Active Profile: ${switchPersonalResult.data.user.activeProfile}`, 'green');
      } else {
        log(`❌ Gabim: ${switchPersonalResult.error || switchPersonalResult.data?.error}`, 'red');
      }

      // Test 8: Switch Profile - COMPANY
      log('\n🔄 Test 8: Switch Profile në COMPANY', 'blue');
      log('─────────────────────────────────────────', 'blue');
      
      const switchCompanyResult = await testAPI('/api/user/switch-profile', 'POST', {
        userId: userId,
        profile: 'COMPANY'
      });
      
      if (switchCompanyResult.success) {
        log('✅ Profil u ndryshua në COMPANY!', 'green');
        log(`   Active Profile: ${switchCompanyResult.data.user.activeProfile}`, 'green');
      } else {
        log(`❌ Gabim: ${switchCompanyResult.error || switchCompanyResult.data?.error}`, 'red');
      }

      // Test 9: Merr Active Profile
      log('\n👤 Test 9: Merr Active Profile', 'blue');
      log('─────────────────────────────────────────', 'blue');
      
      const getProfileResult = await testAPI(`/api/user/switch-profile?userId=${userId}`);
      
      if (getProfileResult.success) {
        log('✅ Active Profile u gjet!', 'green');
        log(`   Active Profile: ${getProfileResult.data.activeProfile}`, 'green');
        log(`   Has Company: ${getProfileResult.data.hasCompany}`, 'green');
        if (getProfileResult.data.company) {
          log(`   Company Name: ${getProfileResult.data.company.name}`, 'green');
        }
      } else {
        log(`❌ Gabim: ${getProfileResult.error || getProfileResult.data?.error}`, 'red');
      }

    } else {
      log('⚠️  Nuk u gjetën shërbime, duke kaluar testin e kompanisë', 'yellow');
    }
  } else {
    log('⚠️  Nuk u gjetën qytete, duke kaluar testet e mëtejshme', 'yellow');
  }

  log('\n✨ Testet u përfunduan!', 'cyan');
  log('\n📊 Përmbledhje:', 'cyan');
  log(`   User ID: ${userId || 'N/A'}`, 'cyan');
  log(`   Company ID: ${companyId || 'N/A'}`, 'cyan');
  log(`   Subscription ID: ${subscriptionId || 'N/A'}`, 'cyan');
}

// Ekzekuto testet
runTests().catch(error => {
  log(`\n❌ Gabim fatal: ${error.message}`, 'red');
  process.exit(1);
});

