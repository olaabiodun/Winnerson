/**
 * test-endpoints.js
 * Automated endpoint tests for the MySQL backend.
 * Run with: node test-endpoints.js [BASE_URL]
 * Default BASE_URL: http://localhost:8084
 *
 * Prints PASS/FAIL for every endpoint.
 */
const BASE = process.argv[2] || 'http://localhost:8084';

let passed = 0;
let failed = 0;

// Token storage across tests
let adminToken    = '';
let ownerToken    = '';
let customerToken = '';
let createdRestaurantId = '';
let createdMenuItemId   = '';
let createdOrderId      = '';
let createdRouteId      = '';
let createdBookingId    = '';
let createdCategoryId   = '';
let createdNotifId      = '';

const req = async (method, url, body, token) => {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {})
  };
  const res  = await fetch(`${BASE}${url}`, opts);
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
};

const pass = (label) => { console.log(`  ✅ PASS  ${label}`); passed++; };
const fail = (label, detail) => { console.log(`  ❌ FAIL  ${label} — ${detail}`); failed++; };

const check = (label, condition, detail = '') => {
  condition ? pass(label) : fail(label, detail);
};

// ── Tests ─────────────────────────────────────────────────────────────────────
const run = async () => {
  console.log(`\n🧪 Running endpoint tests against: ${BASE}\n`);

  // 1. Health
  console.log('── Health ──────────────────────────────────────');
  let r = await req('GET', '/health');
  check('GET /health', r.status === 200 && r.body.status === 'ok', JSON.stringify(r.body));

  // 2. Auth
  console.log('\n── Auth ────────────────────────────────────────');

  r = await req('POST', '/api/auth/register', { name: 'Test Admin', email: `admin_${Date.now()}@test.com`, password: 'test1234', role: 'admin' });
  check('POST /api/auth/register', r.status === 201, JSON.stringify(r.body));
  adminToken = r.body.token || '';

  r = await req('POST', '/api/auth/login', { email: 'owner@winnerson.com', password: 'password123' });
  check('POST /api/auth/login (owner)', r.status === 200, JSON.stringify(r.body));
  ownerToken = r.body.token || '';

  r = await req('POST', '/api/auth/login', { email: 'customer@winnerson.com', password: 'password123' });
  check('POST /api/auth/login (customer)', r.status === 200, JSON.stringify(r.body));
  customerToken = r.body.token || '';

  r = await req('POST', '/api/auth/login', { email: 'admin@winnerson.com', password: 'password123' });
  check('POST /api/auth/login (admin seed)', r.status === 200, JSON.stringify(r.body));
  if (r.body.token) adminToken = r.body.token;

  r = await req('GET', '/api/auth/profile', null, customerToken);
  check('GET /api/auth/profile', r.status === 200 && r.body.email, JSON.stringify(r.body));

  r = await req('PUT', '/api/auth/profile', { phone: '+234 900 000 0000' }, customerToken);
  check('PUT /api/auth/profile', r.status === 200, JSON.stringify(r.body));

  r = await req('POST', '/api/auth/login', { email: 'wrong@test.com', password: 'bad' });
  check('POST /api/auth/login (bad creds → 401)', r.status === 401, JSON.stringify(r.body));

  // 3. Restaurants
  console.log('\n── Restaurants ─────────────────────────────────');

  r = await req('GET', '/api/restaurants');
  check('GET /api/restaurants', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 100));
  const existingRest = r.body[0];

  r = await req('POST', '/api/restaurants', { name: 'Test Eatery', cuisine: 'Fusion', address: '99 Test Lane' }, ownerToken);
  check('POST /api/restaurants', r.status === 201, JSON.stringify(r.body));
  createdRestaurantId = r.body.id || '';

  r = await req('GET', '/api/restaurants/my', null, ownerToken);
  check('GET /api/restaurants/my', r.status === 200, JSON.stringify(r.body));

  if (existingRest) {
    r = await req('GET', `/api/restaurants/${existingRest.id}`);
    check(`GET /api/restaurants/:id`, r.status === 200 && r.body.restaurant, JSON.stringify(r.body).slice(0, 100));

    r = await req('POST', `/api/restaurants/${existingRest.id}/menu`, {
      name: 'Test Dish', price: 999, category: 'Snacks', description: 'Yummy test dish'
    }, ownerToken);
    check('POST /api/restaurants/:id/menu (add item)', r.status === 201 || r.status === 403, JSON.stringify(r.body));
  }

  r = await req('GET', '/api/restaurants/menu/all');
  check('GET /api/restaurants/menu/all', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));
  const firstItem = r.body[0];
  if (firstItem) createdMenuItemId = firstItem.id;

  r = await req('GET', '/api/restaurants/trending');
  check('GET /api/restaurants/trending', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  // 4. Categories
  console.log('\n── Categories ──────────────────────────────────');

  r = await req('GET', '/api/categories');
  check('GET /api/categories', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('POST', '/api/categories', { name: `Cat_${Date.now()}`, icon: 'star', order: 99 }, adminToken);
  check('POST /api/categories (admin)', r.status === 201, JSON.stringify(r.body));
  createdCategoryId = r.body.id || '';

  if (createdCategoryId) {
    r = await req('PUT', `/api/categories/${createdCategoryId}`, { name: `Cat_Updated_${Date.now()}` }, adminToken);
    check('PUT /api/categories/:id (admin)', r.status === 200, JSON.stringify(r.body));

    r = await req('DELETE', `/api/categories/${createdCategoryId}`, null, adminToken);
    check('DELETE /api/categories/:id (admin)', r.status === 200, JSON.stringify(r.body));
  }

  // 5. Orders
  console.log('\n── Orders ──────────────────────────────────────');

  const restForOrder = existingRest || { id: 1 };
  r = await req('POST', '/api/orders', {
    restaurant: restForOrder.id,
    items: [{ name: 'Jollof Rice', qty: 2, price: 1500 }, { name: 'Chapman', qty: 1, price: 600 }],
    total: 3600,
    note: 'Extra sauce'
  }, customerToken);
  check('POST /api/orders', r.status === 201, JSON.stringify(r.body).slice(0, 120));
  createdOrderId = r.body.id || '';

  r = await req('GET', '/api/orders/myorders', null, customerToken);
  check('GET /api/orders/myorders', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 80));

  if (createdOrderId) {
    r = await req('GET', `/api/orders/${createdOrderId}`, null, customerToken);
    check(`GET /api/orders/:id`, r.status === 200, JSON.stringify(r.body).slice(0, 100));

    r = await req('PATCH', `/api/orders/${createdOrderId}/status`, { status: 'preparing' }, ownerToken);
    check('PATCH /api/orders/:id/status', r.status === 200, JSON.stringify(r.body).slice(0, 100));
  }

  // 6. Bus Routes
  console.log('\n── Bus Routes ──────────────────────────────────');

  r = await req('GET', '/api/routes');
  check('GET /api/routes', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('POST', '/api/routes', {
    from: 'Lagos', to: 'Ibadan', departureTime: '08:00 AM', arrivalTime: '11:00 AM',
    duration: '3h', date: '2026-08-01', price: 3000, seats: 14, busType: 'AC Luxury',
    amenities: ['AC', 'WiFi']
  }, ownerToken);
  check('POST /api/routes', r.status === 201, JSON.stringify(r.body).slice(0, 100));
  createdRouteId = r.body.id || '';

  if (createdRouteId) {
    r = await req('PATCH', `/api/routes/${createdRouteId}/status`, { status: 'active' }, ownerToken);
    check('PATCH /api/routes/:id/status', r.status === 200, JSON.stringify(r.body).slice(0, 80));
  }

  // 7. Bookings
  console.log('\n── Bookings ────────────────────────────────────');

  const routeForBooking = createdRouteId || (r.body && r.body[0] && r.body[0].id);
  if (createdRouteId) {
    r = await req('POST', '/api/bookings', { routeId: createdRouteId, seatNo: 5 }, customerToken);
    check('POST /api/bookings', r.status === 201, JSON.stringify(r.body).slice(0, 100));
    createdBookingId = r.body.id || '';
  }

  r = await req('GET', '/api/bookings/mytickets', null, customerToken);
  check('GET /api/bookings/mytickets', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('GET', '/api/bookings/passengers', null, ownerToken);
  check('GET /api/bookings/passengers', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  // 8. Notifications
  console.log('\n── Notifications ───────────────────────────────');

  r = await req('GET', '/api/notifications', null, customerToken);
  check('GET /api/notifications', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));
  if (r.body.length) createdNotifId = r.body[0].id;

  if (createdNotifId) {
    r = await req('PATCH', `/api/notifications/${createdNotifId}/read`, null, customerToken);
    check('PATCH /api/notifications/:id/read', r.status === 200, JSON.stringify(r.body).slice(0, 60));
  }

  r = await req('PATCH', '/api/notifications/read-all', null, customerToken);
  check('PATCH /api/notifications/read-all', r.status === 200, JSON.stringify(r.body));

  // 9. Settings
  console.log('\n── Settings ────────────────────────────────────');

  r = await req('GET', '/api/settings');
  check('GET /api/settings (public)', r.status === 200, JSON.stringify(r.body).slice(0, 80));

  r = await req('POST', '/api/settings', { key: 'testKey', value: 'testValue' }, adminToken);
  check('POST /api/settings (admin)', r.status === 200 || r.status === 201, JSON.stringify(r.body));

  // 10. Admin
  console.log('\n── Admin ───────────────────────────────────────');

  r = await req('GET', '/api/admin/stats', null, adminToken);
  check('GET /api/admin/stats', r.status === 200 && typeof r.body.users === 'number', JSON.stringify(r.body));

  r = await req('GET', '/api/admin/users', null, adminToken);
  check('GET /api/admin/users', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('GET', '/api/admin/restaurants', null, adminToken);
  check('GET /api/admin/restaurants', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('GET', '/api/admin/orders', null, adminToken);
  check('GET /api/admin/orders', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('GET', '/api/admin/routes', null, adminToken);
  check('GET /api/admin/routes', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('GET', '/api/admin/bookings', null, adminToken);
  check('GET /api/admin/bookings', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  r = await req('GET', '/api/admin/withdrawals', null, adminToken);
  check('GET /api/admin/withdrawals', r.status === 200 && Array.isArray(r.body), JSON.stringify(r.body).slice(0, 60));

  // ── Summary ───────────────────────────────────────────────────────────────
  const total = passed + failed;
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`🏁 Results: ${passed}/${total} passed   (${failed} failed)`);
  if (failed === 0) console.log('🎉 All endpoints are working correctly!');
  else              console.log('⚠️  Some endpoints need attention. Check the FAIL lines above.');
  console.log('─'.repeat(50));
};

run().catch(err => {
  console.error('❌ Test runner crashed:', err.message);
  process.exit(1);
});
