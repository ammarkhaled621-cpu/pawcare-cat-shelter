# PawCare – Testing Checklist and Actual Results

**Date of test run:** 13 December 2026. All checks were re-run in the final audit, and the results below are from that run.
**Requirement IDs:** as in the submitted report (FR-01–FR-23, NFR-01–NFR-09). In the final audit, compound requirements were split: FR-13 → FR-13 (maps) + FR-21 (call clinic); FR-16 → FR-16 (Needs replacement) + FR-23 (Replaced); FR-19 → FR-19 (×1.3) + FR-22 (automatic for profiles that prefer large text).
**Environment:** macOS 27.2.1, Node.js 26.15.0, npm 11.21.3, Expo SDK 58 (expo 58.1.3, React Native 0.88.2, React 19.3.0), Google Chrome 158 (headless)
**Tester:** automated scripts run by the project author's development tooling

## What was tested, and how

| Level | What it is | Status |
|---|---|---|
| 1. Static checks | Dependency check (`expo-doctor`), config resolution (`expo config`), Babel syntax parse of every JS file | **Executed** |
| 2. Build | Production bundles exported for **web**, **Android** and **iOS** (Hermes bytecode) with `expo export`, and the Metro dev server started with `expo start` | **Executed** |
| 3. Unit tests | 22 automated tests of the shift rules and the feature-flag configuration (`npm test`, Node test runner) | **Executed** |
| 4. End-to-end UI tests | 14 scripted UI scenarios clicking through the **real app** (web build) in headless Chrome (`scripts/e2e-web.mjs`) | **Executed** |
| 5. Accessibility checks | WCAG 2.1 contrast ratios calculated for every colour pair used; touch-target heights measured in the running app (E14) | **Executed** |
| 6. Real phone (Expo Go on Android/iOS) | Manual test on a physical device | **Partly, reported by the author:** the app was launched in Expo Go on an iPhone, and the Volunteer Dashboard and Coordinator Dashboard rendered (screenshots `screenshots/A1.PNG` and `screenshots/A2.PNG`, report Figure 7.2). No other feature was tested by hand on a phone, and no Android device was used. |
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
| B01 | Web production export | **PASS** – `index.html` + 439 KB JS bundle |
| B02 | Android production export (Hermes) | **PASS** – 1.56 MB `.hbc` bundle |
| B04 | iOS production export (Hermes) | **PASS** – 1.55 MB `.hbc` bundle. This only proves the iOS bundle compiles; the app was not run on iOS. |
| B03 | `expo start` dev server runs and serves the Android dev bundle | **PASS** – run on port 8093 (port 8081 was in use by an unrelated project on the test machine). `/status` returned `packager-status:running`; the Android dev bundle returned HTTP 200 (4.38 MB) and contains PawCare code ("Android Bundled … index.js (762 modules)") |

## 3. Unit tests – shift rules (`npm test`)

Actual output: `tests 22 · pass 22 · fail 0`.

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
| T14 | **FR-16 / FR-23** Cancellation status changes from "Needs replacement" to "Replaced" | PASS |
| T15 | Every vet trip has a clinic with an address, phone, appointment and purpose | PASS |
| T16 | Every shift references existing cats; medication cats are trained-only | PASS |
| T17 | Dates are shown as "Monday 14 Dec" | PASS |
| T18 | **FR-13** exact maps URL for the vet clinic: Google Maps on Android/web (`https://www.google.com/maps/search/?api=1&query=Esimerkkikatu%2012%2C%2070100%20Kuopio`), Apple Maps on iOS (`http://maps.apple.com/?q=…`); "ä" encoded as `%C3%A4` | PASS |
| T19 | **FR-21** exact telephone URL: `tel:+358400000001` and `tel:+358400000002` (spaces removed, `+` kept) | PASS |
| T20 | **FR-20** filter rule for the new volunteer: exactly the shifts s3, s4, s6, s11, s16 remain; none involves medication or needs a skill she lacks | PASS |
| T21 | Medication schedule consistency: only Mon/Wed/Fri/Sun evening shifts involve medication, and every cat's medication time matches those shifts | PASS |
| T22 | Feature flags (`src/config/featureFlags.js`): only `undoCancel` and `onlyEligibleFilter` exist, both on by default, unknown flags are off, and the object is frozen | PASS |

## 4. End-to-end UI tests (web build in headless Chrome)

Actual output: `14/14 end-to-end checks passed`. Screenshots were saved to `documentation/screenshots/` during the same run.

| ID | Scenario (persona) | Verified on screen | Result |
|---|---|---|---|
| E01 | Dashboard loads (student) | Welcome header, "My shifts (0)", "Available shifts", morning/evening times, warning "3 shifts in the next 2 days have nobody yet" | PASS |
| E02 | **Join a shift** (student) | Confirmation message, "My shifts (1)", capacity changed from 1/3 to "2 of 3 places filled · 1 left" | PASS |
| E03 | **Duplicate prevention** (student) | Details show "You are on this shift"; no **Join** button is offered, only **Cancel my place**. On this non-medication shift the training box says "No medication is given on this shift" and Pippa's medication box says "Not given on this shift" | PASS |
| E04 | **Cancel a shift** (student → coordinator) | Capacity back to 1/3; the coordinator screen lists "Aino Korhonen cancelled", count 3 | PASS |
| E05 | **Undo** a cancellation (student; FR-17, a design decision from the first prototype) | "Cancellation undone", back on the shift | PASS |
| E06 | **Medication restriction** (new volunteer) | Card text "not trained for medication yet"; details show "Not available for you"; the cat card says "Only medication-trained volunteers may give this"; the join button has `aria-disabled="true"` | PASS |
| E07 | New volunteer joins a non-medication shift | "My shifts (1)" | PASS |
| E08 | **Vet trip information** (driver) | Clinic name, address "Esimerkkikatu 12, 70100 Kuopio", "Appointment: 10:15", cat warning "Stressed in the car", **Open in maps** and **Call clinic** buttons | PASS |
| E09 | **Large text** (retired; FR-19, FR-22) | Turns on automatically; title font measured at 33.8 px (26 px × 1.3). Tapping the "Large text" row turns it off (26 px) and on again (33.8 px) | PASS |
| E10 | **Coordinator dashboard updates** (coordinator) | Totals 40 volunteers / 30 cats; after one join "Empty shifts" 5 → 4 and the urgent count 3 → 2 | PASS |
| E11 | Coordinator filter "Only shifts needing people" | No FULL shifts listed | PASS |
| E12 | **FR-20 "Only shifts I can join"** (new volunteer) | 19 cards without the filter, **5** with it: Tue morning, Tue evening, Wed/Fri/Sun morning. No card with a medication badge, vet trip, adoption or foster shift, "Cannot join" or "Shift full"; every remaining card has **Join shift**; 19 cards again when the filter is switched off. Screenshot `08-filter-only-shifts-i-can-join.png` | PASS |
| E13 | **FR-13 maps / FR-21 call buttons** (driver) | Tapping **Open in maps** called `window.open("https://www.google.com/maps/search/?api=1&query=Esimerkkikatu%2012%2C%2070100%20Kuopio", "_blank")`; tapping **Call clinic** requested navigation to `tel:+358400000001` (captured with the Chrome DevTools Protocol), and the app stayed open | PASS |
| E14 | **NFR-01 touch targets** (coordinator persona) + trained medication message | Heights of all 104 rendered buttons, tabs and switches on the dashboard (with the persona list open), the details screen (with the UNDO message) and the coordinator screen: none below 44 px. On the medication shift Maria sees "You are trained to give this medication". **The first run of E14 failed**: the visual switch inside the large-text row could still be tapped and was 20 px high. It was made a non-interactive indicator (the 48 px row is the target), and E14 then passed | PASS |
| – | **Navigation** | Covered by E01–E11: tab "My shifts" ↔ "Coordinator", card → details, "Back to shifts", persona switcher | PASS |

**What E13 does and does not prove (FR-13, FR-21).** In the web build, React Native's `Linking.openURL` is implemented by react-native-web: web links go to `window.open(url, "_blank")`, and `tel:` links are assigned to `window.location`. E13 replaces `window.open` with a recorder and listens for the `Page.frameRequestedNavigation` event, so it checks the **exact URL the button hands over**. It does **not** prove that a maps app or phone dialler opens. That hand-over is done by the operating system (Android intents / iOS URL schemes), which cannot be observed in headless Chrome, and no phone or emulator was available. On native platforms `Platform.OS` selects the URL: `ios` gives the Apple Maps URL and `android` the Google Maps URL. Both strings are checked by T18, but the native code path itself was not executed on a phone.

**Feature flags switched off (scripted check).** Both flags were set to `false` temporarily, a web build was exported, and a headless-Chrome script checked it: the dashboard and **Join shift** still appear, the "Only shifts I can join" chip is hidden, join and cancel still work, the cancel message appears, and no **UNDO** button is shown. The flags file was then restored (both `true`), and E01–E14 were run on the default build: 14/14 passed.

**Mutation check (do the new tests fail when the feature is broken?).** Two deliberate faults were introduced temporarily: (1) the "Only shifts I can join" filter line was disabled in `DashboardScreen.js`; (2) `telUrl()` was changed to keep spaces. With these faults, **E12 FAILED**, **E13 FAILED** and **T19 FAILED**. The original code was then restored and all suites were re-run. (The mutation check was run in the QA pass and was not repeated in the final audit.)

Not covered by E2E: the Android hardware back button (`BackHandler`) was not tested because no Android device or emulator was available.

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

### Touch targets (set in `src/components/ui.js`, `App.js`, `PersonaSwitcher.js`; measured in the running app by E14)

| Element | Minimum height | Result |
|---|---|---|
| Primary buttons (Join, Cancel) | 48 px | PASS |
| Small buttons, filter chips | 44 px | PASS (≥ 44 px, WCAG 2.5.5) |
| Bottom tabs | 64 px | PASS |
| Large-text toggle | 48 px (the whole row is the target) | PASS – improved: it was a bare switch before |
| UNDO button in the message | 44 px | PASS – fixed in the QA pass (it was about 42 px: 10 px padding + text) |
| Switch graphic inside the large-text row | not a target | Fixed in the QA pass – it was tappable at 20 px; now `pointerEvents="none"` and hidden from screen readers, and the row is the switch |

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
