const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:8768/';

(async () => {
  const browser = await chromium.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true});
  const page = await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base,{waitUntil:'networkidle'});

  assert.equal(await page.locator('.venue-card').count(),14);
  const coverage=await page.evaluate(()=>({venues:venues.length,food:venues.filter(v=>v.category!=='dacha').length,missing:venues.filter(v=>v.category!=='dacha'&&!demoMenus[v.id]).map(v=>v.id)}));
  assert.equal(coverage.food,12);
  assert.deepEqual(coverage.missing,[]);

  await page.locator('#searchInput').fill('Mirza');
  assert.equal(await page.locator('.venue-card').count(),1);
  await page.locator('#searchInput').fill('nonsense venue');
  assert.equal(await page.locator('.venue-card').count(),0);
  assert.equal(await page.locator('#emptyState').isVisible(),true);
  await page.locator('#resetFilters').click();
  assert.equal(await page.locator('.venue-card').count(),14);
  await page.locator('#filterRow [data-category="restaurant"]').click();
  assert.equal(await page.locator('.venue-card').count(),7);
  await page.locator('#sortSelect').selectOption('name');
  const names=await page.locator('.venue-card h3').allInnerTexts();
  assert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b,'uz')));
  await page.locator('#filterRow [data-category="all"]').click();
  await page.locator('[data-favorite="terrassa"]').click();
  await page.locator('[data-category="favorites"]').click();
  assert.equal(await page.locator('.venue-card').count(),1);
  await page.reload({waitUntil:'networkidle'});
  await page.locator('[data-category="favorites"]').click();
  assert.equal(await page.locator('.venue-card').count(),1);
  await page.locator('[data-favorite="terrassa"]').click();
  assert.equal(await page.locator('.venue-card').count(),0);
  await page.locator('#resetFilters').click();

  await page.locator('[data-details="terrassa"]').click();
  assert.equal(await page.locator('.menu-item').count(),4);
  assert.match(await page.locator('.menu-header').innerText(),/Narxlar demo/);
  await page.locator('#closeDetail').click();
  await page.locator('[data-details="dacha-1"]').click();
  assert.equal(await page.locator('.menu-item').count(),0);
  await page.locator('#closeDetail').click();

  const future=await page.evaluate(()=>xivaDateTime(new Date(Date.now()+3*86400000)).date);
  await page.locator('#searchDate').fill(future);
  await page.locator('#guestSelect').selectOption('6');
  await page.locator('[data-details="mirza"]').click();
  await page.locator('[data-book="mirza"]').click();
  await page.waitForURL('**/login.html?**');
  assert.equal(new URL(page.url()).searchParams.get('date'),future);
  assert.equal(new URL(page.url()).searchParams.get('guests'),'6');
  await page.locator('#loginEmail').fill('demo@xiva.uz');
  await page.locator('#loginPassword').fill('wrong');
  await page.locator('#loginForm button[type=submit]').click();
  assert.equal(await page.locator('#loginError').isVisible(),true);
  await page.locator('#fillDemo').click();
  await page.locator('#loginForm button[type=submit]').click();
  await page.waitForURL('**/index.html');
  assert.equal(await page.locator('#bookingDialog').evaluate(e=>e.open),true);
  assert.equal(await page.locator('#bookingDate').inputValue(),future);
  assert.equal(await page.locator('#bookingGuests').inputValue(),'6');

  await page.locator('#bookingName').fill('Sinov foydalanuvchi');
  await page.locator('#bookingPhone').fill('---------');
  await page.locator('#bookingForm button[type=submit]').click();
  assert.match(await page.locator('#toast').innerText(),/to‘g‘ri telefon/);
  assert.equal(await page.locator('#bookingDialog').evaluate(e=>e.open),true);
  await page.locator('#bookingPhone').fill('+998 90 123 45 67');
  await page.locator('#bookingDate').fill(await page.evaluate(()=>today()));
  await page.locator('#bookingTime').fill('00:01');
  await page.locator('#bookingForm button[type=submit]').click();
  assert.match(await page.locator('#toast').innerText(),/Kelajakdagi sana/);
  await page.locator('#bookingDate').fill(future);
  await page.locator('#bookingTime').fill('18:00');
  await page.locator('#bookingForm button[type=submit]').click();
  assert.equal(await page.locator('.booking-item').count(),1);
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#openBookings').click();
  assert.equal(await page.locator('.booking-item').count(),1);
  await page.locator('#closeBookings').click();
  await page.locator('[data-details="mirza"]').click();
  await page.locator('[data-book="mirza"]').click();
  await page.locator('#bookingDate').fill(future);
  await page.locator('#bookingTime').fill('18:00');
  await page.locator('#bookingName').fill('Sinov foydalanuvchi');
  await page.locator('#bookingPhone').fill('+998 90 123 45 67');
  await page.locator('#bookingForm button[type=submit]').click();
  assert.match(await page.locator('#toast').innerText(),/allaqachon bor/);
  assert.equal(await page.locator('#bookingDialog').evaluate(e=>e.open),true);
  await page.locator('#closeBooking').click();
  await page.locator('#openBookings').click();
  await page.locator('[data-cancel]').click();
  assert.equal(await page.locator('.booking-item').count(),0);
  await page.locator('#closeBookings').click();
  await page.locator('#authLink').click();
  assert.equal(await page.locator('#authLabel').innerText(),'Kirish');
  await page.locator('#openBookings').click();
  await page.waitForURL('**/login.html?next=bookings');

  const mobile=await browser.newPage({viewport:{width:390,height:844}});
  mobile.on('pageerror',error=>errors.push(error.message));
  for(const width of [390,320]){
    await mobile.setViewportSize({width,height:844});
    await mobile.goto(base,{waitUntil:'networkidle'});
    const widths=await mobile.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
    assert.equal(widths[0],widths[1],`mobile overflow at ${width}`);
  }
  await mobile.goto(base+'login.html',{waitUntil:'networkidle'});
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),320);
  for(const asset of ['index.html','login.html','app.js','login.js','menu-data.js','styles.css','hero-khiva.webp','food-khiva.webp','dacha-khiva.webp']){
    assert.equal((await page.request.get(base+asset)).status(),200,asset);
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({coverage,search:true,categories:true,sort:true,favoritesPersist:true,menus:true,login:true,prefillAfterLogin:true,validation:true,duplicatePrevention:true,bookingPersistence:true,cancel:true,mobile:[390,320],assets:true,pageErrors:errors}));
  await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
