// Automated tests for the PawCare shift rules.
// Run with: npm test   (uses Node's built-in test runner, no extra packages)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cats, clinics, initialShifts, volunteers } from '../src/data/mockData.js';
import {
  canJoin,
  cancelShift,
  cancellationStatus,
  coordinatorStats,
  coverage,
  formatDate,
  isUrgent,
  joinShift,
  mapsUrl,
  placesLeft,
  telUrl,
} from '../src/logic/shiftLogic.js';

const v = (id) => volunteers.find((x) => x.id === id);
const s = (shifts, id) => shifts.find((x) => x.id === id);
const STUDENT = v('v2');
const RETIRED = v('v3');
const DRIVER = v('v4');
const NEW = v('v5');

test('T01 sample data matches the case: about 40 volunteers and 30 cats', () => {
  assert.equal(volunteers.length, 40);
  assert.equal(cats.length, 30);
  assert.equal(new Set(volunteers.map((x) => x.id)).size, 40, 'volunteer ids are unique');
});

test('T02 morning shifts are 07:00-10:00 and evening shifts 17:00-19:00', () => {
  for (const sh of initialShifts) {
    if (sh.type === 'morning') assert.deepEqual([sh.start, sh.end], ['07:00', '10:00']);
    if (sh.type === 'evening') assert.deepEqual([sh.start, sh.end], ['17:00', '19:00']);
  }
});

test('T03 joining a shift adds the volunteer and reduces places left by one', () => {
  const before = s(initialShifts, 's3');
  const { shifts, result } = joinShift(initialShifts, 's3', STUDENT);
  assert.equal(result.ok, true);
  assert.ok(s(shifts, 's3').assigned.includes('v2'));
  assert.equal(placesLeft(s(shifts, 's3')), placesLeft(before) - 1);
  assert.ok(!before.assigned.includes('v2'), 'original data is not mutated');
});

test('T04 duplicate assignment is prevented', () => {
  const once = joinShift(initialShifts, 's3', STUDENT).shifts;
  const { shifts, result } = joinShift(once, 's3', STUDENT);
  assert.equal(result.ok, false);
  assert.equal(result.code, 'DUPLICATE');
  assert.equal(s(shifts, 's3').assigned.filter((id) => id === 'v2').length, 1);
});

test('T05 a full shift cannot be joined', () => {
  const full = s(initialShifts, 's1'); // 3 of 3
  assert.equal(placesLeft(full), 0);
  const r = canJoin(full, STUDENT, initialShifts);
  assert.equal(r.code, 'FULL');
});

test('T06 new volunteer cannot join a medication shift', () => {
  const med = s(initialShifts, 's2');
  assert.equal(med.involvesMedication, true);
  const { shifts, result } = joinShift(initialShifts, 's2', NEW);
  assert.equal(result.ok, false);
  assert.equal(result.code, 'MEDICATION');
  assert.ok(!s(shifts, 's2').assigned.includes('v5'));
});

test('T07 medication-trained volunteer can join the same medication shift', () => {
  const { result } = joinShift(initialShifts, 's2', RETIRED);
  assert.equal(result.ok, true);
});

test('T08 new volunteer can still join a non-medication feeding shift', () => {
  const { result } = joinShift(initialShifts, 's4', NEW);
  assert.equal(result.ok, true);
});

test('T09 volunteer without driving skill cannot take a vet trip', () => {
  const r = canJoin(s(initialShifts, 's5'), STUDENT, initialShifts);
  assert.equal(r.code, 'SKILL');
  assert.match(r.reason, /Driving/);
});

test('T10 overlapping shifts on the same day are prevented (double booking)', () => {
  // Driver joins the Tuesday vet trip 09:30-12:00, then tries the Tuesday morning 07:00-10:00.
  const afterVet = joinShift(initialShifts, 's5', DRIVER).shifts;
  const r = canJoin(s(afterVet, 's3'), { ...DRIVER, skills: [...DRIVER.skills, 'cleaning'] }, afterVet);
  assert.equal(r.code, 'OVERLAP');
});

test('T11 cancelling frees the place and only works for assigned volunteers', () => {
  const { shifts, result } = cancelShift(initialShifts, 's1', 'v3');
  assert.equal(result.ok, true);
  assert.ok(!s(shifts, 's1').assigned.includes('v3'));
  assert.equal(placesLeft(s(shifts, 's1')), 1);
  const again = cancelShift(shifts, 's1', 'v3');
  assert.equal(again.result.code, 'NOT_ASSIGNED');
});

test('T12 coverage states and urgent empty-shift warning', () => {
  assert.equal(coverage(s(initialShifts, 's2')), 'empty');
  assert.equal(coverage(s(initialShifts, 's3')), 'partial');
  assert.equal(coverage(s(initialShifts, 's1')), 'full');
  assert.equal(isUrgent(s(initialShifts, 's2')), true, 'empty shift today is urgent');
  assert.equal(isUrgent(s(initialShifts, 's17')), false, 'empty shift on Sunday is not yet urgent');
});

test('T13 coordinator statistics update after join and cancel', () => {
  const before = coordinatorStats(initialShifts, volunteers, cats);
  assert.equal(before.totalVolunteers, 40);
  assert.equal(before.totalCats, 30);
  const joined = joinShift(initialShifts, 's2', RETIRED).shifts; // s2 was empty
  const after = coordinatorStats(joined, volunteers, cats);
  assert.equal(after.emptyShifts, before.emptyShifts - 1);
  assert.equal(after.openPlaces, before.openPlaces - 1);
  const cancelled = cancelShift(joined, 's2', 'v3').shifts;
  assert.deepEqual(coordinatorStats(cancelled, volunteers, cats), before);
});

test('T14 cancellation status changes to Replaced when the shift is full again', () => {
  const c = { id: 'x', shiftId: 's1', volunteerId: 'v3', at: 'now' };
  const afterCancel = cancelShift(initialShifts, 's1', 'v3').shifts;
  assert.equal(cancellationStatus(c, afterCancel), 'Needs replacement');
  const refilled = joinShift(afterCancel, 's1', STUDENT).shifts;
  assert.equal(cancellationStatus(c, refilled), 'Replaced');
});

test('T15 every vet trip has a clinic with an address and phone number', () => {
  const trips = initialShifts.filter((x) => x.type === 'vet');
  assert.ok(trips.length >= 1);
  for (const t of trips) {
    const clinic = clinics[t.vetTrip.clinicId];
    assert.ok(clinic && clinic.address && clinic.phone, `clinic for ${t.id}`);
    assert.ok(t.vetTrip.appointment && t.vetTrip.purpose);
  }
});

test('T16 every shift references existing cats; medication cats are flagged trained-only', () => {
  for (const sh of initialShifts) {
    for (const id of sh.catIds) assert.ok(cats.find((c) => c.id === id), `${sh.id} -> ${id}`);
  }
  for (const c of cats.filter((x) => x.medication)) assert.equal(c.medication.trainedOnly, true);
});

test('T17 dates are formatted as readable weekday text', () => {
  assert.equal(formatDate('2026-12-14'), 'Monday 14 Dec');
  assert.equal(formatDate('2026-12-20'), 'Sunday 20 Dec');
});

test('T18 FR-13 maps URL for the vet trip clinic is exact for each platform', () => {
  const address = clinics[s(initialShifts, 's5').vetTrip.clinicId].address; // Esimerkkikatu 12, 70100 Kuopio
  const q = 'Esimerkkikatu%2012%2C%2070100%20Kuopio';
  assert.equal(mapsUrl(address, 'android'), `https://www.google.com/maps/search/?api=1&query=${q}`);
  assert.equal(mapsUrl(address, 'web'), `https://www.google.com/maps/search/?api=1&query=${q}`);
  assert.equal(mapsUrl(address, 'ios'), `http://maps.apple.com/?q=${q}`);
  // Non-ASCII characters (ä) are percent-encoded as UTF-8.
  assert.equal(
    mapsUrl(clinics.c2.address, 'android'),
    'https://www.google.com/maps/search/?api=1&query=N%C3%A4ytetie%204%2C%2070150%20Kuopio'
  );
});

test('T19 FR-21 telephone URL removes spaces and keeps the + prefix', () => {
  assert.equal(telUrl(clinics.c1.phone), 'tel:+358400000001');
  assert.equal(telUrl(clinics.c2.phone), 'tel:+358400000002');
});

test('T20 FR-20 eligibility filter rule: new volunteer keeps only shifts she can join', () => {
  // Same predicate as the "Only shifts I can join" chip in DashboardScreen.js.
  const eligible = initialShifts.filter((sh) => canJoin(sh, NEW, initialShifts).ok).map((sh) => sh.id);
  assert.deepEqual(eligible.sort(), ['s11', 's16', 's3', 's4', 's6']);
  for (const id of eligible) {
    const sh = s(initialShifts, id);
    assert.equal(sh.involvesMedication, false, `${id} must not involve medication`);
    assert.ok(sh.requiredSkills.every((k) => NEW.skills.includes(k)), `${id} skills`);
  }
});

test('T21 medication schedule is consistent: only Mon/Wed/Fri/Sun evening shifts involve medication', () => {
  for (const sh of initialShifts) {
    const day = formatDate(sh.date).split(' ')[0];
    const medEvening = sh.type === 'evening' && ['Monday', 'Wednesday', 'Friday', 'Sunday'].includes(day);
    assert.equal(sh.involvesMedication, medEvening, `${sh.id} (${sh.type} ${day})`);
  }
  for (const c of cats.filter((x) => x.medication)) {
    assert.match(c.medication.time, /Mon, Wed, Fri and Sun/, `${c.name} medication must match the medication shifts`);
  }
});

test('T22 feature flags: only the optional Kano features are flagged, all on by default and read-only', async () => {
  const { FEATURES, isEnabled } = await import('../src/config/featureFlags.js');
  assert.deepEqual(Object.keys(FEATURES).sort(), ['onlyEligibleFilter', 'undoCancel']);
  for (const [name, value] of Object.entries(FEATURES)) {
    assert.equal(value, true, `${name} should be on by default`);
    assert.equal(isEnabled(name), true);
  }
  assert.equal(isEnabled('doesNotExist'), false, 'unknown flags are off');
  assert.ok(Object.isFrozen(FEATURES), 'flags cannot be changed at run time');
});
