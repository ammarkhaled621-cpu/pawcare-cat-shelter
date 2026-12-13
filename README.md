# 🐾 PawCare – Cat Shelter Shifts

PawCare is a mobile app prototype for planning volunteer shifts in a small cat shelter. It was made for the **Product Design & Development** course at **Savonia University of Applied Sciences** (student: Ammar Khalil).

The app is built with **Expo + React Native (JavaScript)** and runs entirely on local sample data. It has no backend, database or login.

📄 **Report:** [`report/PawCare_Report.pdf`](report/PawCare_Report.pdf) (Markdown source: [`report/PawCare_Report.md`](report/PawCare_Report.md); longer working version: [`report/PawCare_Report_extended.md`](report/PawCare_Report_extended.md))
🧪 **Test results:** [`documentation/testing-checklist.md`](documentation/testing-checklist.md)

---

## Problem statement

The shelter has about **40 volunteers** and **30 cats**. Its work consists of morning feeding and cleaning (07:00–10:00), evening feeding (17:00–19:00), weekend adoption visits, vet trips by car and kitten fostering. It is organised through a shared spreadsheet, a WhatsApp group and a coordinator who contacts people by hand. This causes six problems:

1. Empty shifts are discovered too late.
2. About 200 WhatsApp messages a week make shift swaps hard to follow.
3. Double bookings happen while other shifts stay empty.
4. New volunteers sign up for tasks they are not trained for.
5. Cat-specific information is on paper.
6. Drivers lack the clinic address and trip details.

PawCare replaces this with **one current view of the shifts**. Its rules prevent double bookings and untrained medication tasks, and every shift links to its cat and vet-trip information.

## Personas

| Persona | Name in the app | Key need |
|---|---|---|
| Coordinator | Maria Virtanen | See empty shifts and cancellations early |
| Student volunteer | Aino Korhonen | Join and cancel quickly as her timetable changes |
| Retired volunteer | Pekka Lehtonen | Large text, simple navigation on an older phone |
| Volunteer driver | Jussi Mäkinen | Clinic address, appointment and cat information |
| New volunteer | Lena Fischer | Cannot give medication; needs to know what she may do |

Use the **"Viewing as → Change person"** card on the dashboard to try the app as each persona.

## Features

**Screen 1 – Volunteer Dashboard**
- Welcome header, "My shifts" (current assignments) and "Available shifts"
- Morning, evening, vet, adoption and foster shifts with date, time and capacity bar ("2 of 3 places filled · 1 left")
- **Join shift** / **Cancel my place**, with **UNDO** after a cancellation
- Red warning for empty shifts in the next two days
- Filters: Morning / Evening / Vet-adoption-foster / *Only shifts I can join*
- Large-text mode (×1.3), switched on automatically for the retired persona

**Screen 2 – Shift Details**
- Shift information, team and coverage
- "Can I do this shift?" verdict, required skills (✓/✗) and training restrictions
- **Medication permission check.** Untrained volunteers cannot join medication shifts.
- Cat profiles with warnings, care instructions and medication rules
- Vet trip card: clinic, address, phone, appointment, pick-up, items to bring, **Open in maps**, **Call clinic**

**Screen 3 – Coordinator Dashboard**
- Total volunteers (40), total cats (30), shifts with open places, empty shifts, assigned volunteers, coverage %
- Urgent empty-shift box
- Cancellations with their status: *Needs replacement* or *Replaced*
- Shift coverage by day (EMPTY / NEEDS PEOPLE / FULL, shown as both text and colour), with a filter for shifts that need people

**Rules enforced** (`src/logic/shiftLogic.js`): no duplicate assignment, no joining a full shift, no medication shift without medication training, no shift without the required skill (for example driving), and no overlapping shifts on the same day. Places left and all coordinator figures update immediately.

## Screenshots

| Volunteer dashboard | Medication restriction | Vet trip | Coordinator |
|---|---|---|---|
| ![](documentation/screenshots/01-volunteer-dashboard.png) | ![](documentation/screenshots/04-medication-blocked.png) | ![](documentation/screenshots/05-vet-trip-details.png) | ![](documentation/screenshots/07-coordinator-dashboard.png) |

More screenshots are in [`documentation/screenshots/`](documentation/screenshots). They were captured automatically from the web build during the end-to-end test run.

## Technologies

- Expo SDK 58, React Native 0.88, React 19 (JavaScript, no TypeScript)
- React `useState` and Context (text scale only); no navigation or state library
- `react-native-safe-area-context`; `react-native-web` and `react-dom` for the web build
- Node's built-in test runner for the unit tests (no extra dependency)

## Installation

You need [Node.js](https://nodejs.org/) 20 or newer and npm.

```bash
git clone https://github.com/ammarkhaled621-cpu/pawcare-cat-shelter.git
cd pawcare-cat-shelter
npm install
```

## Run with Expo

```bash
npx expo start
```

- **Phone:** install **Expo Go** (Android or iOS) and scan the QR code. The phone and computer must be on the same network. Expo Go must support SDK 58.
- **Web browser:** press `w` in the terminal (or run `npm run web`).
- **Android emulator / iOS simulator:** press `a` / `i`.

## Tests

```bash
npm test              # 22 unit tests of the shift rules and feature flags
npm run check:syntax  # Babel parse of every JS file
npx expo-doctor       # dependency / config check
```

The end-to-end UI test (`scripts/e2e-web.mjs`) clicks through the exported web build in headless Chrome. See [`documentation/testing-checklist.md`](documentation/testing-checklist.md) for how to run it, and for the **actual results** of the latest run. The app has **not** been tested on a physical phone.

## Repository structure

```
pawcare-cat-shelter/
├── App.js                    # state, navigation (tabs + details), feedback/undo
├── index.js                  # Expo entry point
├── app.json                  # Expo config (name "PawCare")
├── babel.config.js
├── package.json
├── assets/                   # icons and splash
├── src/
│   ├── data/mockData.js      # 40 volunteers, 30 cats, 19 shifts, 2 clinics
│   ├── logic/shiftLogic.js   # pure rules: canJoin, joinShift, cancelShift, stats
│   ├── config/featureFlags.js  # flags for optional features (undo, eligibility filter); all on
│   ├── components/           # ui.js (theme, Button, Badge, …), ShiftCard, PersonaSwitcher
│   └── screens/              # DashboardScreen, ShiftDetailsScreen, CoordinatorScreen
├── tests/shiftLogic.test.js  # unit tests T01–T22 (npm test)
├── scripts/
│   ├── check-syntax.js       # syntax check
│   ├── e2e-web.mjs           # end-to-end UI test + screenshots
│   └── build-report-pdf.mjs  # builds the PDF report from Markdown
├── report/
│   ├── PawCare_Report.pdf
│   ├── PawCare_Report.md
│   └── PawCare_Report_extended.md  # longer working version, kept for reference
└── documentation/
    ├── system-boundary.mmd
    ├── function-decomposition.mmd
    ├── decision-table.md
    ├── testing-checklist.md
    └── screenshots/
```

## Limitations

This is a course prototype. Data resets when the app reloads, the persona switcher stands in for real login, and notifications and shift swaps between named volunteers are not implemented. All names, cats, clinics, addresses and phone numbers are fictional sample data.
