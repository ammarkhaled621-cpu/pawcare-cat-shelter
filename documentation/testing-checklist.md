# PawCare – Testing Checklist and Actual Results

**Date of test run:** 13 December 2026
**Environment:** macOS 27.2.1, Node.js 26.15.0, npm 11.21.3, Expo SDK 58 (expo 58.1.3, React Native 0.88.2, React 19.3.0), Google Chrome 158 (headless)
**Tester:** automated scripts run by the project author's development tooling

## What was tested, and how

| Level | What it is | Status |
|---|---|---|
| 1. Static checks | Dependency check (`expo-doctor`), config resolution (`expo config`), Babel syntax parse of every JS file | **Executed** |
| 2. Build | Production bundles exported for **web** and **Android** (Hermes bytecode) with `expo export`, and the Metro dev server started with `expo start` | **Executed** |
| 3. Unit tests | 17 automated tests of the shift rules (`npm test`, Node test runner) | **Executed** |
| 4. End-to-end UI tests | 11 scripted UI scenarios clicking through the **real app** (web build) in headless Chrome (`scripts/e2e-web.mjs`) | **Executed** |
| 5. Accessibility checks | WCAG 2.1 contrast ratios calculated for every colour pair used; touch-target sizes checked in the code | **Executed** |
| 6. Real phone (Expo Go on Android/iOS) | Manual test on a physical device | **Not executed** – no device was connected to the development machine. The Android bundle compiles, but behaviour on a real phone has not been observed. |
| 7. Tests with real users | Usability test with shelter volunteers | **Not executed.** The persona walkthroughs in the report are *simulated* by the author. |

## 1. Static checks

| ID | Check | Command | Actual result |
|---|---|---|---|
| S01 | Project dependencies are compatible with the Expo SDK | `npx expo-doctor` | **PASS** – "20/20 checks passed. No issues detected!" (the first run found a schema error for `splash` in app.json, which was fixed) |
| S02 | App configuration resolves | `npx expo config --type public` | **PASS** – name "PawCare", slug `pawcare-cat-shelter`, sdkVersion 58.0.0 |
| S03 | JavaScript syntax of all source files | `npm run check:syntax` | **PASS** – 13/13 files parsed with `babel-preset-expo` |
| S04 | No network or backend calls (offline prototype) | `grep -rnE "fetch\(|axios|XMLHttpRequest|WebSocket" App.js src` | **PASS** – no matches |

## 2. Build checks

| ID | Check | Actual result |
|---|---|---|
| B01 | Web production export | **PASS** – `index.html` + 438 KB JS bundle |
| B02 | Android production export (Hermes) | **PASS** – 1.56 MB `.hbc` bundle |
| B03 | `expo start` dev server runs and serves the Android dev bundle | **PASS** – `/status` returned `packager-status:running`; the Android bundle returned HTTP 200 ("Android Bundled … index.js (762 modules)") |

## 3. Unit tests – shift rules (`npm test`)

Actual output: `tests 17 · pass 17 · fail 0`.

| ID | Test | Result |
|---|---|---|
| T01 | Sample data has 40 volunteers (unique IDs) and 30 cats | PASS |
| T02 | Morning = 07:00–10:00, evening = 17:00–19:00 | PASS |
| T03 | Joining adds the volunteer and reduces places by one, without mutating the original data | PASS |
| T04 | Duplicate assignment is rejected (`DUPLICATE`), still exactly one assignment | PASS |
| T05 | Full shift cannot be joined (`FULL`) | PASS |
| T06 | New volunteer is blocked from the medication shift (`MEDICATION`) | PASS |
| T07 | Medication-trained volunteer can join the same shift | PASS |
| T08 | New volunteer can join a feeding shift without medication | PASS |
| T09 | Volunteer without the driving skill cannot take a vet trip (`SKILL`) | PASS |
| T10 | Overlapping shifts on the same day are rejected (`OVERLAP`) | PASS |
| T11 | Cancelling frees the place; cancelling twice is rejected (`NOT_ASSIGNED`) | PASS |
| T12 | Coverage states empty / partial / full; urgent flag for empty shifts within 2 days | PASS |
| T13 | Coordinator statistics change after a join and return to the start values after a cancel | PASS |
| T14 | Cancellation status changes from "Needs replacement" to "Replaced" | PASS |
| T15 | Every vet trip has a clinic with an address, phone, appointment and purpose | PASS |
| T16 | Every shift references existing cats; medication cats are trained-only | PASS |
| T17 | Dates are shown as "Monday 14 Dec" | PASS |

## 4. End-to-end UI tests (web build in headless Chrome)

Actual output: `11/11 end-to-end checks passed`. Screenshots were saved to `documentation/screenshots/` during the same run.

| ID | Scenario (persona) | Verified on screen | Result |
|---|---|---|---|
| E01 | Dashboard loads (student) | Welcome header, "My shifts (0)", "Available shifts", morning/evening times, warning "3 shifts in the next 2 days have nobody yet" | PASS |
| E02 | **Join a shift** (student) | Confirmation message, "My shifts (1)", capacity changed from 1/3 to "2 of 3 places filled · 1 left" | PASS |
| E03 | **Duplicate prevention** (student) | Details show "You are on this shift"; no **Join** button is offered, only **Cancel my place** | PASS |
| E04 | **Cancel a shift** (student → coordinator) | Capacity back to 1/3; the coordinator screen lists "Aino Korhonen cancelled", count 3 | PASS |
| E05 | **Undo** a cancellation (student) | "Cancellation undone", back on the shift | PASS |
| E06 | **Medication restriction** (new volunteer) | Card text "not trained for medication yet"; details show "Not available for you"; the cat card says "Only medication-trained volunteers may give this"; the join button has `aria-disabled="true"` | PASS |
| E07 | New volunteer joins a non-medication shift | "My shifts (1)" | PASS |
| E08 | **Vet trip information** (driver) | Clinic name, address "Esimerkkikatu 12, 70100 Kuopio", "Appointment: 10:15", cat warning "Stressed in the car", **Open in maps** and **Call clinic** buttons | PASS |
| E09 | **Large text** (retired) | Turns on automatically; title font measured at 33.8 px (26 px × 1.3) | PASS |
| E10 | **Coordinator dashboard updates** (coordinator) | Totals 40 volunteers / 30 cats; after one join "Empty shifts" 5 → 4 and the urgent count 3 → 2 | PASS |
| E11 | Coordinator filter "Only shifts needing people" | No FULL shifts listed | PASS |
| – | **Navigation** | Covered by E01–E11: tab "My shifts" ↔ "Coordinator", card → details, "Back to shifts", persona switcher | PASS |

Not covered by E2E: the **Open in maps** and **Call clinic** buttons are present, but they were not tapped. They hand over to the operating system (`Linking.openURL`), which cannot be observed in headless Chrome. The Android hardware back button (`BackHandler`) was not tested because no Android device or emulator was available.

## 5. Accessibility checks

### Contrast (WCAG 2.1 SC 1.4.3, minimum 4.5:1 for normal text). Ratios computed with the WCAG relative-luminance formula.

| Pair | Colours | Ratio | Result |
|---|---|---|---|
| Body text on background | #1C1917 / #F6F4EF | 15.91:1 | PASS |
| Muted text on card | #57534E / #FFFFFF | 7.63:1 | PASS |
| Muted text on background | #57534E / #F6F4EF | 6.94:1 | PASS |
| White on primary button | #FFFFFF / #0F5F63 | 7.40:1 | PASS |
| Primary on card (secondary button) | #0F5F63 / #FFFFFF | 7.40:1 | PASS |
| Danger on danger background | #B91C1C / #FEF2F2 | 5.91:1 | PASS |
| Warning on warning background | #92400E / #FFFBEB | 6.84:1 | PASS |
| Success on success background | #166534 / #F0FDF4 | 6.81:1 | PASS |
| Info on info background | #1E40AF / #EFF6FF | 8.01:1 | PASS |
| Disabled label on disabled button | #57534E / #D6D3D1 | 5.12:1 | PASS |
| White message on success / info / danger | – | 7.13 / 8.72 / 6.47:1 | PASS |

### Touch targets (code inspection of `src/components/ui.js`, `App.js`, `PersonaSwitcher.js`)

| Element | Minimum height | Result |
|---|---|---|
| Primary buttons (Join, Cancel) | 48 px | PASS |
| Small buttons, filter chips | 44 px | PASS (≥ 44 px, WCAG 2.5.5) |
| Bottom tabs | 64 px | PASS |
| Large-text toggle | 48 px (the whole row is the target) | PASS – improved: it was a bare switch before |

## How to repeat the tests

```bash
npm install
npx expo-doctor
npm run check:syntax
npm test

# End-to-end (needs Google Chrome and puppeteer-core outside the project)
npx expo export --platform web --output-dir /tmp/pawcare-web
python3 -m http.server 8765 --directory /tmp/pawcare-web &
npm install --prefix /tmp/pw puppeteer-core
node scripts/e2e-web.mjs /tmp/pw/node_modules/puppeteer-core documentation/screenshots
```
