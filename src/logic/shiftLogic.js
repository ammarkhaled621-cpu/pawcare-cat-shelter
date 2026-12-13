// PawCare – pure shift rules. No React here, so the rules can be
// tested with `npm test` (Node's built-in test runner).
import { DEMO_TODAY, SKILLS } from '../data/mockData.js';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function daysFromToday(iso, today = DEMO_TODAY) {
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
}

export function placesLeft(shift) {
  return shift.capacity - shift.assigned.length;
}

// 'empty' (nobody), 'partial' (some places open) or 'full'.
export function coverage(shift) {
  if (shift.assigned.length === 0) return 'empty';
  if (placesLeft(shift) > 0) return 'partial';
  return 'full';
}

// An empty shift that starts within the next 2 days needs action now.
export function isUrgent(shift, today = DEMO_TODAY) {
  const d = daysFromToday(shift.date, today);
  return coverage(shift) === 'empty' && d >= 0 && d <= 2;
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function overlaps(a, b) {
  return (
    a.date === b.date &&
    toMinutes(a.start) < toMinutes(b.end) &&
    toMinutes(b.start) < toMinutes(a.end)
  );
}

export function missingSkills(shift, volunteer) {
  return shift.requiredSkills.filter((s) => !volunteer.skills.includes(s));
}

// Decides whether `volunteer` may join `shift`. Returns { ok, code, reason }.
// The order of checks follows the decision table in documentation/decision-table.md.
export function canJoin(shift, volunteer, allShifts) {
  if (shift.assigned.includes(volunteer.id)) {
    return { ok: false, code: 'DUPLICATE', reason: 'You are already on this shift.' };
  }
  if (placesLeft(shift) <= 0) {
    return { ok: false, code: 'FULL', reason: 'This shift is full.' };
  }
  if (shift.involvesMedication && !volunteer.skills.includes('medication')) {
    return {
      ok: false,
      code: 'MEDICATION',
      reason:
        'This shift includes giving medication. You are not trained for medication yet – ask the coordinator about training.',
    };
  }
  const missing = missingSkills(shift, volunteer);
  if (missing.length > 0) {
    return {
      ok: false,
      code: 'SKILL',
      reason: `Training needed: ${missing.map((s) => SKILLS[s]).join(', ')}.`,
    };
  }
  const clash = allShifts.find(
    (other) => other.id !== shift.id && other.assigned.includes(volunteer.id) && overlaps(other, shift)
  );
  if (clash) {
    return {
      ok: false,
      code: 'OVERLAP',
      reason: `You already have "${clash.title}" at ${clash.start}–${clash.end} that day.`,
    };
  }
  return { ok: true, code: 'OK', reason: '' };
}

// Returns { shifts, result }. `shifts` is a new array; the input is not mutated.
export function joinShift(shifts, shiftId, volunteer) {
  const shift = shifts.find((s) => s.id === shiftId);
  if (!shift) return { shifts, result: { ok: false, code: 'NOT_FOUND', reason: 'Shift not found.' } };
  const result = canJoin(shift, volunteer, shifts);
  if (!result.ok) return { shifts, result };
  return {
    shifts: shifts.map((s) => (s.id === shiftId ? { ...s, assigned: [...s.assigned, volunteer.id] } : s)),
    result,
  };
}

// Returns { shifts, result }. Only removes the volunteer if they are on the shift.
export function cancelShift(shifts, shiftId, volunteerId) {
  const shift = shifts.find((s) => s.id === shiftId);
  if (!shift || !shift.assigned.includes(volunteerId)) {
    return { shifts, result: { ok: false, code: 'NOT_ASSIGNED', reason: 'You are not on this shift.' } };
  }
  return {
    shifts: shifts.map((s) =>
      s.id === shiftId ? { ...s, assigned: s.assigned.filter((id) => id !== volunteerId) } : s
    ),
    result: { ok: true, code: 'OK', reason: '' },
  };
}

export function myShifts(shifts, volunteerId) {
  return shifts.filter((s) => s.assigned.includes(volunteerId));
}

export function sortShifts(shifts) {
  return [...shifts].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}

export function coordinatorStats(shifts, volunteers, cats) {
  const assignedIds = new Set(shifts.flatMap((s) => s.assigned));
  return {
    totalVolunteers: volunteers.length,
    totalCats: cats.length,
    totalShifts: shifts.length,
    openPlaces: shifts.reduce((n, s) => n + placesLeft(s), 0),
    shiftsWithOpenPlaces: shifts.filter((s) => placesLeft(s) > 0).length,
    emptyShifts: shifts.filter((s) => coverage(s) === 'empty').length,
    urgentShifts: shifts.filter((s) => isUrgent(s)).length,
    assignedVolunteers: assignedIds.size,
    coveragePercent: Math.round(
      (100 * shifts.reduce((n, s) => n + s.assigned.length, 0)) /
        shifts.reduce((n, s) => n + s.capacity, 0)
    ),
  };
}

// A cancellation is "Replaced" when the shift is full again, otherwise it still needs cover.
export function cancellationStatus(cancellation, shifts) {
  const shift = shifts.find((s) => s.id === cancellation.shiftId);
  if (!shift) return 'Unknown';
  return placesLeft(shift) > 0 ? 'Needs replacement' : 'Replaced';
}

// URLs handed to the operating system by the vet trip buttons (FR-13).
// iOS opens Apple Maps; Android and web open Google Maps.
export function mapsUrl(address, os) {
  const q = encodeURIComponent(address);
  return os === 'ios' ? `http://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function telUrl(phone) {
  return `tel:${phone.replace(/\s/g, '')}`;
}
