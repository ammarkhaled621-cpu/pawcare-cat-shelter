// End-to-end UI test of the exported web build in headless Chrome.
// Usage:
//   npx expo export --platform web --output-dir <dist>
//   (serve <dist> on http://localhost:8765)
//   node scripts/e2e-web.mjs <path-to-puppeteer-core> <screenshot-dir>
// Requires Google Chrome and puppeteer-core (not a project dependency on purpose).
import { createRequire } from 'node:module';

const [, , puppeteerPath, shotDir] = process.argv;
const puppeteer = createRequire(import.meta.url)(puppeteerPath);
const URL = 'http://localhost:8765';
const results = [];

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 400, height: 1000, deviceScaleFactor: 2 });
await page.goto(URL, { waitUntil: 'networkidle0' });

const text = () => page.evaluate(() => document.body.innerText);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Clicks the n-th button/tab whose visible text or aria-label equals `label`.
async function click(label, n = 0) {
  const ok = await page.evaluate(
    (label, n) => {
      const els = [...document.querySelectorAll('[role=button],[role=tab],[role=switch],button')].filter(
        (e) => e.innerText.trim() === label || e.getAttribute('aria-label') === label
      );
      if (!els[n]) return false;
      els[n].click();
      return true;
    },
    label,
    n
  );
  if (!ok) throw new Error(`Button "${label}" #${n} not found`);
  await wait(300);
}
async function scrollTop() {
  await page.evaluate(() => document.querySelectorAll('div').forEach((d) => (d.scrollTop = 0)));
}
async function shot(name) {
  await scrollTop();
  await page.screenshot({ path: `${shotDir}/${name}.png` });
}
// Screenshot of a lower part of the current screen (scrolls the scroll view).
async function shotScrolled(name, y) {
  await page.evaluate((y) => document.querySelectorAll('div').forEach((d) => {
    if (d.scrollHeight > d.clientHeight + 10) d.scrollTop = y;
  }), y);
  await wait(200);
  await page.screenshot({ path: `${shotDir}/${name}.png` });
}
async function check(id, description, fn) {
  try {
    const detail = await fn();
    results.push({ id, description, result: 'PASS', detail: detail || '' });
  } catch (e) {
    results.push({ id, description, result: 'FAIL', detail: e.message });
  }
}
function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}
// Opens the details of the first shift card whose text contains `match`.
async function openShift(match) {
  const ok = await page.evaluate((match) => {
    for (const b of document.querySelectorAll('[role=button]')) {
      if (b.innerText.trim() !== 'View details') continue;
      let el = b;
      while (el && el.innerText.split('View details').length - 1 === 1) {
        if (el.innerText.includes(match)) {
          b.click();
          return true;
        }
        el = el.parentElement;
      }
    }
    return false;
  }, match);
  if (!ok) throw new Error(`No shift card containing "${match}"`);
  await wait(300);
}
async function choosePersona(fullName) {
  await click('My shifts');
  await click('Change person');
  const ok = await page.evaluate((fullName) => {
    const el = [...document.querySelectorAll('[role=button]')].find((e) => e.innerText.startsWith(fullName));
    if (el) el.click();
    return !!el;
  }, fullName);
  if (!ok) throw new Error(`Persona ${fullName} not found`);
  await wait(300);
}
async function stat(label) {
  return page.evaluate((label) => {
    const el = [...document.querySelectorAll('[aria-label]')].find((e) => e.getAttribute('aria-label').startsWith(label + ':'));
    return el ? el.getAttribute('aria-label').split(': ')[1] : null;
  }, label);
}

// ---------------------------------------------------------------- tests
await check('E01', 'Volunteer dashboard loads with header, my shifts, available shifts and urgent warning', async () => {
  const t = await text();
  expect(t.includes('Hello, Aino!'), 'welcome header missing');
  expect(t.includes('My shifts (0)'), 'my shifts section missing');
  expect(t.includes('Available shifts'), 'available shifts missing');
  expect(/3 shifts in the next 2 days have nobody yet/.test(t), 'urgent warning missing');
  expect(t.includes('07:00–10:00') && t.includes('17:00–19:00'), 'morning/evening times missing');
  await shot('01-volunteer-dashboard');
  return 'Header, sections, morning/evening times and "3 shifts ... nobody yet" warning visible';
});

await check('E02', 'Join shift: student joins Tuesday morning; capacity and My shifts update', async () => {
  await click('Join shift', 0);
  const t = await text();
  expect(t.includes('You joined "Morning feeding & cleaning"'), 'confirmation missing');
  expect(t.includes('My shifts (1)'), 'my shifts count not 1');
  expect(t.includes('2 of 3 places filled · 1 left'), 'capacity not updated to 2 of 3');
  await shot('02-after-join');
  return 'Toast shown; My shifts (1); capacity 1/3 -> 2/3';
});

await check('E03', 'Duplicate prevention: joined shift shows "Cancel my place", no second Join for it', async () => {
  await openShift('You are on this shift');
  const t = await text();
  expect(t.includes('You are on this shift'), 'not shown as assigned');
  const joinCount = await page.evaluate(
    () => [...document.querySelectorAll('[role=button]')].filter((e) => e.innerText.trim() === 'Join shift').length
  );
  expect(joinCount === 0, 'Join button still offered on details of an assigned shift');
  expect(t.includes('Cancel my place'), 'cancel button missing');
  // Medication consistency on a non-medication shift (Pippa is on the morning shift).
  expect(t.includes('No medication is given on this shift'), 'training box text missing');
  expect(t.includes('Not given on this shift'), 'cat medication box contradicts the shift');
  await shot('03-shift-details-assigned');
  return 'Details show "You are on this shift" and only "Cancel my place"; medication box says "Not given on this shift"';
});

await check('E04', 'Cancel shift: place is freed and coordinator sees the cancellation', async () => {
  await click('Cancel my place');
  let t = await text();
  expect(t.includes('You left "Morning feeding & cleaning"'), 'cancel confirmation missing');
  expect(t.includes('1 of 3 places filled · 2 left'), 'capacity not restored');
  await click('Coordinator');
  t = await text();
  expect(t.includes('Cancellations (3)'), 'cancellation count not 3');
  expect(t.includes('Aino Korhonen cancelled'), 'cancellation entry missing');
  return 'Capacity back to 1/3; coordinator lists "Aino Korhonen cancelled" (3 cancellations)';
});

await check('E05', 'Undo cancellation (FR-17, design decision from the first prototype)', async () => {
  await click('My shifts');
  await click('Join shift', 0);
  await click('Cancel my place', 0);
  await click('UNDO');
  const t = await text();
  expect(t.includes('Cancellation undone'), 'undo message missing');
  expect(t.includes('My shifts (1)'), 'not back on the shift');
  await click('Cancel my place', 0); // clean up for the next tests
  return 'UNDO restores the place';
});

await check('E06', 'Medication restriction: new volunteer is blocked from medication shift', async () => {
  await choosePersona('Lena Fischer');
  let t = await text();
  expect(t.includes('Hello, Lena!'), 'persona not switched');
  expect(t.includes('You are not trained for medication yet'), 'medication reason missing on card');
  await openShift('Evening feeding + medication');
  t = await text();
  expect(t.includes('Evening feeding + medication'), 'wrong shift opened: ' + t.slice(0, 80));
  expect(t.includes('Not available for you'), 'not-available notice missing');
  expect(t.includes('Only medication-trained volunteers may give this'), 'cat medication warning missing');
  const disabled = await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role=button]')].find((e) => e.innerText.trim() === 'Cannot join');
    return b && b.getAttribute('aria-disabled');
  });
  expect(disabled === 'true', 'join button is not disabled');
  await shot('04-medication-blocked');
  await shotScrolled('04b-cat-profiles-medication-warning', 1150);
  await click('‹ Back to shifts');
  return 'Card and details explain restriction; Join button aria-disabled=true';
});

await check('E07', 'New volunteer can still join a non-medication feeding shift', async () => {
  await click('Join shift', 0);
  const t = await text();
  expect(t.includes('My shifts (1)'), 'could not join');
  await click('Cancel my place', 0);
  return 'Joined and then cancelled a non-medication shift';
});

await check('E08', 'Driver sees veterinary trip, clinic address, appointment and maps/call buttons', async () => {
  await choosePersona('Jussi Mäkinen');
  await click('Vet / adoption / foster');
  await openShift('Vet trip – dental check-up');
  const t = await text();
  expect(t.includes('Vet trip – dental check-up'), 'vet shift not opened: ' + t.slice(0, 80));
  expect(t.includes('Esimerkkikatu 12, 70100 Kuopio'), 'clinic address missing');
  expect(t.includes('Appointment: 10:15'), 'appointment missing');
  expect(t.includes('Stressed in the car'), 'cat warning missing');
  expect(t.includes('Open in maps') && t.includes('Call clinic'), 'map/call buttons missing');
  await shot('05-vet-trip-details');
  await shotScrolled('05b-vet-trip-clinic-and-cat', 1250);
  await click('‹ Back to shifts');
  await click('All');
  return 'Clinic, address, phone, appointment, pick-up, items and cat warning shown';
});

await check('E09', 'Retired volunteer: large text switches on automatically (x1.3)', async () => {
  await choosePersona('Pekka Lehtonen');
  const size = await page.evaluate(() => {
    const el = [...document.querySelectorAll('[role=heading],div')].find((e) => e.innerText === 'Hello, Pekka!');
    return el ? parseFloat(getComputedStyle(el).fontSize) : null;
  });
  expect(size && Math.abs(size - 33.8) < 0.5, `title font size ${size}px, expected 33.8px`);
  await shot('06-large-text-retired');
  // Tapping the "Large text" row (not the small switch) turns the mode off and on again.
  const titleSize = () =>
    page.evaluate(() => {
      const el = [...document.querySelectorAll('[role=heading],h1,h2,div')].find((e) => e.innerText === 'Hello, Pekka!');
      return el ? parseFloat(getComputedStyle(el).fontSize) : null;
    });
  await click('Large text');
  const off = await titleSize();
  await click('Large text');
  const on = await titleSize();
  expect(off === 26 && Math.abs(on - 33.8) < 0.5, `row toggle: off ${off}px, on ${on}px`);
  return `Title font size ${size}px (26px x 1.3); tapping the row: ${off}px -> ${on}px`;
});

await check('E10', 'Coordinator dashboard shows totals and updates when a shift is filled', async () => {
  await choosePersona('Maria Virtanen');
  await click('Coordinator');
  const vols = await stat('Total volunteers');
  const catsN = await stat('Total cats');
  const emptyBefore = await stat('Empty shifts');
  expect(vols === '40' && catsN === '30', `totals ${vols}/${catsN}`);
  await shot('07-coordinator-dashboard');
  await shotScrolled('07b-coordinator-coverage', 1500);
  await click('My shifts');
  // Maria (all skills) joins the first joinable shift: Monday evening + medication (empty)
  await click('Join shift', 0);
  await click('Coordinator');
  const emptyAfter = await stat('Empty shifts');
  expect(Number(emptyAfter) === Number(emptyBefore) - 1, `empty ${emptyBefore} -> ${emptyAfter}`);
  const t = await text();
  expect(t.includes('Action needed: 2 empty shift(s)'), 'urgent count did not drop to 2');
  return `Volunteers 40, cats 30; empty shifts ${emptyBefore} -> ${emptyAfter}; urgent 3 -> 2`;
});

await check('E11', 'Coordinator filter "Only shifts needing people" hides full shifts', async () => {
  await click('Only shifts needing people');
  const t = await text();
  expect(!t.includes('FULL\n'), 'full shifts still shown');
  await click('All shifts');
  return 'Only EMPTY / NEEDS PEOPLE shifts listed';
});

// Texts of all shift cards currently on screen (one entry per "View details" button).
async function cardTexts() {
  return page.evaluate(() =>
    [...document.querySelectorAll('[role=button]')]
      .filter((b) => b.innerText.trim() === 'View details')
      .map((b) => {
        let el = b;
        while (el.parentElement && el.parentElement.innerText.split('View details').length - 1 === 1) el = el.parentElement;
        return el.innerText;
      })
  );
}

await check('E12', 'FR-20 "Only shifts I can join" filter (new volunteer) hides medication and unqualified shifts', async () => {
  await choosePersona('Lena Fischer');
  await click('All');
  const before = await cardTexts();
  expect(before.length === 19, `expected 19 cards without filter, got ${before.length}`);
  await click('Only shifts I can join');
  const after = await cardTexts();
  const summary = after.map((t) => t.split('\n').filter((l) => /Morning|Evening|Vet|Adoption|Kitten|Dec/.test(l)).slice(-2).join(' / '));
  expect(after.length === 5, `expected 5 eligible cards, got ${after.length}: ${summary.join(' | ')}`);
  for (const t of after) {
    expect(!/Medication|\+ medication/.test(t), 'medication shift shown: ' + t.slice(0, 60));
    expect(!/Vet trip|adoption visits|foster/i.test(t), 'unqualified shift shown: ' + t.slice(0, 60));
    expect(!/Cannot join|Shift full/.test(t), 'non-joinable shift shown: ' + t.slice(0, 60));
    expect(t.includes('Join shift'), 'card without Join button: ' + t.slice(0, 60));
  }
  const expected = [
    ['Morning feeding & cleaning', 'Tuesday 15 Dec'],
    ['Evening feeding', 'Tuesday 15 Dec'],
    ['Morning feeding & cleaning', 'Wednesday 16 Dec'],
    ['Morning feeding & cleaning', 'Friday 18 Dec'],
    ['Morning feeding & cleaning', 'Sunday 20 Dec'],
  ];
  for (const [title, date] of expected) {
    expect(after.some((t) => t.includes(`${title}\n${date}`)), `missing eligible shift ${title} ${date}`);
  }
  await shot('08-filter-only-shifts-i-can-join');
  await click('Only shifts I can join'); // switch the filter off again
  const reset = await cardTexts();
  expect(reset.length === 19, `filter off should show 19 cards again, got ${reset.length}`);
  return `19 cards -> 5 eligible (Tue morning, Tue evening, Wed/Fri/Sun morning); no medication, vet, adoption, foster, full or "Cannot join" cards; 19 again when switched off`;
});

await check('E13', 'FR-13 "Open in maps" and FR-21 "Call clinic" pass the exact URLs to the OS hand-over', async () => {
  // react-native-web implements Linking.openURL with window.open(url) for web links
  // and window.location = url for tel: links. Both are captured here instead of
  // leaving the page; the real OS hand-over (maps app / dialler) cannot happen in headless Chrome.
  await choosePersona('Jussi Mäkinen');
  await openShift('Vet trip – dental check-up');
  await page.evaluate(() => {
    window.__opened = [];
    window.open = (url, target, features) => {
      window.__opened.push({ url, target, features });
      return null;
    };
  });
  const cdp = await page.createCDPSession();
  await cdp.send('Page.enable');
  const navigations = [];
  cdp.on('Page.frameRequestedNavigation', (e) => navigations.push(e.url));
  await click('Open in maps');
  const opened = await page.evaluate(() => window.__opened);
  const mapsExpected = 'https://www.google.com/maps/search/?api=1&query=Esimerkkikatu%2012%2C%2070100%20Kuopio';
  expect(opened.length === 1 && opened[0].url === mapsExpected, 'maps URL was ' + JSON.stringify(opened));
  await click('Call clinic');
  await wait(500);
  const tel = navigations.find((u) => u.startsWith('tel:'));
  expect(tel === 'tel:+358400000001', 'tel navigation was ' + JSON.stringify(navigations));
  const stillHere = (await text()).includes('Vet trip – dental check-up');
  expect(stillHere, 'app page was left after tapping Call clinic');
  await click('‹ Back to shifts');
  return `maps: window.open("${mapsExpected}", "_blank"); call: navigation requested to "${tel}"`;
});

await check('E14', 'NFR-01 touch targets >= 44 px measured on every screen; trained volunteer sees the "trained" medication message', async () => {
  // Height of every button, tab and switch currently rendered (CSS px).
  const small = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[role=button],[role=tab],[role=switch]')]
        // Elements that cannot receive taps (pointer-events: none) are not touch targets.
        .filter((e) => getComputedStyle(e).pointerEvents !== 'none')
        .map((e) => ({ label: (e.getAttribute('aria-label') || e.innerText).trim().slice(0, 30), h: e.getBoundingClientRect().height }))
        .filter((x) => x.h > 0 && x.h < 44)
    );
  const counted = () => page.evaluate(() => document.querySelectorAll('[role=button],[role=tab],[role=switch]').length);
  let total = 0;
  const problems = [];
  await choosePersona('Maria Virtanen');
  await click('Change person'); // open the persona list too
  problems.push(...(await small()));
  total += await counted();
  await click('Close');
  await openShift('Evening feeding + medication'); // Maria joined this medication shift in E10
  const t = await text();
  expect(t.includes('You are trained to give this medication'), 'trained medication message missing');
  problems.push(...(await small()));
  total += await counted();
  await click('Cancel my place');
  await page.waitForFunction(() => [...document.querySelectorAll('[role=button]')].some((e) => e.innerText.trim() === 'UNDO'));
  problems.push(...(await small()));
  total += await counted();
  await click('UNDO');
  await click('Coordinator');
  problems.push(...(await small()));
  total += await counted();
  expect(problems.length === 0, 'targets below 44 px: ' + JSON.stringify(problems));
  return `${total} controls measured on dashboard (with persona list), details (with UNDO message) and coordinator; none below 44 px; "You are trained to give this medication" shown`;
});

await browser.close();
console.log(JSON.stringify(results, null, 2));
const failed = results.filter((r) => r.result !== 'PASS').length;
console.log(`\n${results.length - failed}/${results.length} end-to-end checks passed`);
process.exit(failed ? 1 : 0);
