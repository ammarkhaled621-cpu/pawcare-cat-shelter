---
title: "PawCare – Cat Shelter Shifts"
subtitle: "Product design and development of a volunteer shift app"
institution: "Savonia University of Applied Sciences"
course: "Product Design & Development"
student: "Ammar Khalil"
date: "December 2026"
repo: "https://github.com/ammarkhaled621-cpu/pawcare-cat-shelter"
---

<div class="info">

**Project information**

| | |
|---|---|
| Repository | **https://github.com/ammarkhaled621-cpu/pawcare-cat-shelter** |
| Application | Expo SDK 58, React Native, JavaScript. Three screens: Volunteer Dashboard, Shift Details, Coordinator Dashboard. Hard-coded sample data, no backend. |
| Run | `npm install`, then `npx expo start`. Scan the QR code with Expo Go, or press `w` for the web version. |
| Evidence | 22 unit tests (`npm test`) and 14 end-to-end UI tests on the web build; web, Android and iOS bundles export. Details: `documentation/testing-checklist.md`. |

</div>

# 1. Ideation

**Case.** A small cat shelter has about 40 volunteers and 30 cats. The work consists of morning feeding and cleaning (07:00–10:00), evening feeding (17:00–19:00), weekend adoption visits, veterinary trips by car and fostering kittens at home. The coordinator wants an app that is easy, fast and user-friendly.

| ID | Problem (from the case) | Consequence |
|---|---|---|
| P1 | Empty shifts are noticed only the day before | Cats risk missing care; last-minute phone calls |
| P2 | About 200 chat messages a week; shift swaps get lost | Nobody knows the current rota |
| P3 | Two people turn up for one shift while another has nobody | Wasted time and open gaps |
| P4 | New volunteers sign up for tasks they are not trained for, such as medication | Safety risk for the cats |
| P5 | Cat-specific notes are kept on paper | Warnings and diets are not at hand |
| P6 | Drivers lack the clinic address and trip details | Late or missed vet appointments |

**Design opportunity.** *How might we give every volunteer one current view of the shifts that only lets them take shifts they are qualified for, and that gives them the cat and trip information each shift needs?*

**Creative method 1 – SCAMPER** (Eberle, 1971, *SCAMPER: Games for Imagination Development*), applied to the current spreadsheet + chat process:

| Question | Generated idea |
|---|---|
| Substitute | I1 A shift board with visible free places instead of chat messages |
| Combine | I2 Shift list combined with the paper cat notes: each shift shows its cats |
| Adapt | I3 "Seat booking": capacity bars and one-tap Join |
| Modify / magnify | I4 Magnify the gaps: a red warning for empty shifts within two days |
| Put to other use | I5 Use the training record as a booking rule: medication shifts locked for untrained volunteers; I10 a filter that shows only the shifts I can join |
| Eliminate | I6 Coordinator dashboard instead of manual counting; I7 vet trip card instead of "where is the clinic?" messages |
| Reverse | I8 Volunteers see what is needed instead of the coordinator chasing them; I9 large text that adapts to the user |

**Creative method 2 – Morphological chart** (Zwicky, 1969, *Discovery, Invention, Research through the Morphological Approach*). Each row is a sub-function, and the options form the solution space:

| Sub-function | A | B | C | D |
|---|---|---|---|---|
| Show free shifts | Spreadsheet | Printed rota | Mobile list with capacity bars | Web calendar |
| Book / cancel | Message the coordinator | Edit a cell | One-tap Join / Cancel | Chat-bot command |
| Prevent double booking | Coordinator checks | Formula warning | Rule blocks duplicates and overlaps | – |
| Prevent untrained tasks | Trust the volunteer | Colour codes | Skill check blocks booking | Coordinator approval |
| Cat information | Paper folder | Shared document | Cat profile linked to the shift | – |
| Vet trip information | Chat message | Spreadsheet note | Trip card with maps and call buttons | Printed sheet |

The ideas also included push reminders (I11), direct swap requests (I12), an in-app chat (I13) and a leaderboard (I14); Section 3 decides which of them are in scope. **Honesty note:** both methods were documented while writing this report, after the first prototype existed (see Section 9).

# 2. Personas and Scenarios

The personas follow the five roles in the case. Names and details are fictional; no interviews were held.

| Persona | Goals and needs | Frustrations and limitations |
|---|---|---|
| **Maria Virtanen, Coordinator**, part-time employee | Keep the weekly shift list covered; see gaps early; handle cancellations without long phone rounds | Finds empty shifts the day before; phones people when someone cancels; reads around 200 chat messages a week |
| **Aino Korhonen, Student volunteer**, 22 | Fit shifts around a timetable that changes every week; join and cancel in seconds | Lost swaps in the chat; knows her free hours only a few days ahead; no medication or driving training |
| **Pekka Lehtonen, Retired volunteer**, 71 | Keep a regular routine; know exactly what to do with each cat | Older phone; needs large text and a simple interface; finds busy chats stressful |
| **Jussi Mäkinen, Volunteer driver**, 38 | Arrive at the right clinic on time with the right cat, carrier and papers | Often receives only "vet on Thursday, can you drive?"; does not know which cats are difficult to handle |
| **Lena Fischer, New volunteer**, 29 | Start helping quickly without making mistakes | **Not yet permitted to give medication alone**; does not know the unwritten rules |

**User scenarios** (user scenario method: situation → actions in PawCare → outcome):

| Persona | Scenario |
|---|---|
| Coordinator | *Monday morning.* Maria opens the **Coordinator** tab. A red box shows three empty shifts in the next two days, and a cancellation by Olli on Tuesday morning is marked *Needs replacement*. She has medication training, so she joins the empty Monday-evening medication shift herself, and the empty-shift count drops from 5 to 4. She contacts trained drivers only about the vet trip. |
| Student | *Sunday evening.* Aino filters *Morning* and taps **Join shift** on Tuesday 07:00–10:00; the capacity bar changes from 1/3 to 2/3. On Monday her placement moves, so she taps **Cancel my place**. After a mis-tap she uses **UNDO**. The coordinator sees the open place without a chat message. |
| Retired | Pekka opens the app and the text is already 30 % larger, because his profile prefers it. *My shifts* shows Monday morning. He opens it and reads that Pippa has kidney disease (renal diet only) and that her fluids are not given on his shift. |
| Driver | Jussi filters *Vet / adoption / foster*, opens Tuesday's dental check-up and sees the clinic, address, phone number, appointment time (10:15), where to collect the cat and carrier, and a warning that the cat is stressed in the car. He taps **Join shift**, then **Open in maps**. |
| New volunteer | Lena sees that the Monday evening shift is empty but marked *Cannot join – not trained for medication yet, ask the coordinator*. She switches on *Only shifts I can join* and joins Tuesday morning feeding instead. |

# 3. Kano Analysis

The Kano model (Kano et al., 1984, "Attractive quality and must-be quality") classifies each feature from a pair of answers: how the user feels if the feature is present (functional) and if it is absent (dysfunctional). **No questionnaire was run.** The author estimated each persona's answers from the case and the persona profiles, and classified them with the standard evaluation table:

| Functional ↓ / Dysfunctional → | Like | Must-be | Neutral | Live with | Dislike |
|---|:-:|:-:|:-:|:-:|:-:|
| **Like** | Q | A | A | A | P |
| **Must-be / Neutral / Live with** | R | I | I | I | M |
| **Dislike** | R | R | R | R | Q |

M = Must-be, P = Performance, A = Attractive, I = Indifferent, R = Reverse, Q = Questionable. Example: Lena, K4 training check. Present: "I expect it" (Must-be); absent: "I dislike it, I could harm a cat" → **M**.

| # | Feature | Coord. | Student | Retired | Driver | New | Scope decision |
|---|---|:-:|:-:|:-:|:-:|:-:|---|
| K1 | Shift list with date, time and free places | M | M | M | M | M | In scope |
| K2 | Join / cancel in the app | P | M | P | P | M | In scope |
| K3 | Duplicate and overlap prevention | M | P | P | P | P | In scope |
| K4 | Training / medication check | M | I | P | I | M | In scope |
| K5 | Warning for empty shifts within 2 days | M | A | I | I | A | In scope |
| K6 | Cat profile with warnings and care | P | P | M | P | M | In scope |
| K7 | Vet trip card with clinic details | P | I | I | M | I | In scope |
| K8 | "Open in maps" / "Call clinic" | I | I | I | A | I | In scope (cheap A) |
| K9 | Coordinator dashboard | M | I | I | I | I | In scope |
| K10 | Large-text mode | I | I | M | I | I | In scope |
| K11 | Undo after cancelling | A | A | A | A | A | In scope (cheap A) |
| K12 | "Only shifts I can join" filter | I | A | I | I | A | In scope (cheap A) |
| K13 | Push reminders | A | A | P | A | A | Out: needs a backend |
| K14 | In-app chat | I | I | R | I | I | Out: Reverse, recreates P2 |
| K15 | Points / leaderboard | I | I | R | I | R | Out: Reverse |

**From Kano to the MVP.** The minimum viable product (MVP) is the smallest version that solves P1–P6 for all five personas. The Kano classes decide what goes into it:

| Kano class | Features | MVP decision |
|---|---|---|
| Must-be for at least one persona | K1–K7, K9, K10 | **MVP core, always on.** Leaving one out fails a persona: K4 the new volunteer, K7 the driver, K9 the coordinator, K10 the retired volunteer |
| Performance (more is better) | The same core features for other personas, e.g. K2 join/cancel, K3, K6 | Built to a measurable level: one tap (NFR-08), feedback within 1 s (NFR-09) |
| Attractive, cheap without a backend | K8 maps/call, K11 undo, K12 "only shifts I can join" | Included; K11 and K12 sit behind feature flags (Section 7) |
| Attractive, needs a backend | K13 push reminders | Deferred to a later release |
| Reverse | K14 in-app chat, K15 leaderboard | Excluded |

The requirements in Section 5 cover exactly the MVP core and the included Attractive features.

# 4. Function Analysis

**Black box.** First the system is treated as a closed box with inputs and outputs (Pahl et al., 2007, *Engineering Design*).

```mermaid bb
flowchart LR
    IN["<b>Inputs</b><br/>volunteer skills & preferences<br/>shift plan · cat records<br/>clinic & trip data · user actions"]
    BB[["<b>PawCare</b><br/>Keep every shift covered<br/>by a qualified, informed volunteer"]]
    OUT["<b>Outputs</b><br/>updated rota & places left<br/>confirmation or reason for refusal<br/>empty / urgent warnings · cat & trip info<br/>coordinator statistics · maps / phone hand-over"]
    IN --> BB --> OUT
```

**Sub-functions.** The main function is broken down into four functions and 16 sub-functions, each traced to its EARS requirement:

```mermaid tree
flowchart TB
    MAIN["<b>MAIN FUNCTION</b><br/>Keep every cat-care shift covered<br/>by a qualified volunteer"]
    subgraph A["1 Inform volunteers"]
        direction TB
        A1["1.1 List shifts<br/>FR-01, FR-02"] --- A2["1.2 Show places left<br/>FR-01"] --- A3["1.3 Warn about<br/>empty shifts<br/>FR-10"] --- A4["1.4 Filter shifts<br/>FR-20"]
    end
    subgraph B["2 Allocate volunteers"]
        direction TB
        B1["2.1 Join shift<br/>FR-03"] --- B2["2.2 Cancel + undo<br/>FR-04, FR-17"] --- B3["2.3 Prevent duplicates<br/>and overlaps<br/>FR-05, FR-06"] --- B4["2.4 Enforce capacity<br/>FR-09"]
    end
    subgraph C["3 Protect cat welfare"]
        direction TB
        C1["3.1 Check skills<br/>FR-08"] --- C2["3.2 Block untrained<br/>medication<br/>FR-07"] --- C3["3.3 Show cat info<br/>FR-11"] --- C4["3.4 Vet trip info<br/>and hand-over<br/>FR-12, FR-13, FR-21"]
    end
    subgraph D["4 Support coordination"]
        direction TB
        D1["4.1 Count totals<br/>FR-14"] --- D2["4.2 Coverage per shift<br/>FR-18"] --- D3["4.3 Cancellation status<br/>FR-16, FR-23"] --- D4["4.4 Live update<br/>FR-15"]
    end
    MAIN --> A & B & C & D
```

**System boundary** (source: `documentation/system-boundary.mmd`). Inside the boundary are the functions the prototype implements, sharing one local data store. Outside are the five personas, the phone's maps app and dialler, and the old chat and spreadsheet that PawCare replaces for shift management. Login, notifications and a shared server are outside the prototype's boundary.

```mermaid boundary
flowchart LR
    COORD["Coordinator"]
    STUD["Student"]
    RET["Retired"]
    DRV["Driver"]
    NEW["New volunteer"]
    subgraph APP["PawCare app – system boundary"]
        F1["Shifts: view, filter,<br/>join, cancel, undo"]
        F2["Training &<br/>medication check"]
        F3["Cat profiles"]
        F4["Vet trip &<br/>clinic info"]
        F5["Coordinator<br/>dashboard"]
        F6["Large-text mode"]
        DATA[("Local data")]
    end
    MAPS["Maps app"]
    PHONE["Phone dialler"]
    OLD["Chat & spreadsheet<br/>(replaced)"]:::out
    STUD --> F1
    RET --> F1
    RET --> F6
    NEW --> F2
    NEW --> F3
    DRV --> F4
    COORD --> F5
    F4 -. "maps URL" .-> MAPS
    F4 -. "tel: URL" .-> PHONE
    APP ~~~ OLD
    classDef out fill:#f5f5f4,stroke:#a8a29e,stroke-dasharray: 5 5,color:#57534e
```

# 5. Requirements (EARS)

The requirements use the EARS patterns (Mavin et al., 2009, "Easy Approach to Requirements Syntax", IEEE RE'09): **Ubiquitous** ("The … shall …"), **Event-driven** ("When …"), **State-driven** ("While …"), **Optional feature** ("Where …") and **Unwanted behaviour** ("If …, then …"). They cover only the in-scope functions of Section 4. The system name "PawCare" is abbreviated to "the app".

| ID | Pattern | Requirement | From |
|---|---|---|---|
| FR-01 | Ubiquitous | The app shall display every shift of the current week with its title, date, start time, end time and number of free places. | K1, P3 |
| FR-02 | Ubiquitous | The app shall present morning shifts as 07:00–10:00 and evening shifts as 17:00–19:00. | Case |
| FR-03 | Event | When an eligible volunteer selects "Join shift", the app shall assign the volunteer to the shift and show a confirmation. | K2, P2 |
| FR-04 | Event | When an assigned volunteer selects "Cancel my place", the app shall remove the assignment and record the cancellation for the coordinator. | K2, P1 |
| FR-05 | Unwanted | If a volunteer tries to join a shift they are already assigned to, then the app shall reject the request. | K3, P3 |
| FR-06 | Unwanted | If a volunteer tries to join a shift that overlaps one of their own shifts, then the app shall reject the request and name the overlapping shift. | K3, P3 |
| FR-07 | Unwanted | If a volunteer without medication training tries to join a medication shift, then the app shall reject the request and state that medication training is required. | K4, P4 |
| FR-08 | Unwanted | If a volunteer lacks a skill that a shift requires, then the app shall disable joining and name the missing skill. | K4, P4 |
| FR-09 | State | While a shift has no free places, the app shall label it "FULL" and disable joining. | K3, P3 |
| FR-10 | State | While a shift dated within the next two days has no volunteers, the app shall show an urgent warning on both dashboards. | K5, P1 |
| FR-11 | Event | When a user opens a shift, the app shall show the warnings, care instructions and medication rule of every cat on that shift. | K6, P5 |
| FR-12 | Optional | Where a shift is a vet trip, the app shall show the clinic name, address, phone number, appointment time, pick-up and carrier instructions, and items to bring. | K7, P6 |
| FR-13 | Optional | Where a shift is a vet trip, the app shall provide "Open in maps", which hands the clinic address to the maps service as a maps URL. | K8, P6 |
| FR-14 | Ubiquitous | The coordinator dashboard shall show total volunteers, total cats, shifts with open places, empty shifts, assigned volunteers and coverage %. | K9, P1 |
| FR-15 | Event | When an assignment changes, the coordinator dashboard shall show the updated figures without a restart. | K9, P1 |
| FR-16 | State | While a cancelled shift has free places, the app shall mark the cancellation "Needs replacement". | K9, P2 |
| FR-17 | Event | When a volunteer selects "Undo" within 8 seconds of cancelling, the app shall restore the assignment. | K11, P2 |
| FR-18 | Ubiquitous | The app shall label every shift EMPTY, NEEDS PEOPLE or FULL. | K9, P1 |
| FR-19 | Optional | Where large-text mode is on, the app shall display all text at 130 % of its default size. | K10 |
| FR-20 | Event | When a volunteer turns on "Only shifts I can join", the app shall list only shifts that the volunteer is eligible to join. | K12, P4 |
| FR-21 | Optional | Where a shift is a vet trip, the app shall provide "Call clinic", which hands the clinic phone number to the dialler as a `tel:` URL. | K8, P6 |
| FR-22 | State | While the selected profile prefers large text, the app shall turn large-text mode on. | K10 |
| FR-23 | State | While a cancelled shift has no free places, the app shall mark the cancellation "Replaced". | K9, P2 |
| NFR-01 | Ubiquitous | Every interactive control shall have a touch target at least 44 px high. | K10 |
| NFR-02 | Ubiquitous | The app shall show shift status as text in addition to colour. | K10 |
| NFR-03 | Ubiquitous | Every text and background colour pair shall have a contrast ratio of at least 4.5:1 (WCAG 2.1 AA). | K10 |
| NFR-04 | Ubiquitous | The prototype shall operate with local data only, without a network connection or user account. | Brief |
| NFR-05 | Ubiquitous | The app shall build for Android, iOS and the web from one Expo JavaScript code base. | Brief |
| NFR-06 | Ubiquitous | The shift rules shall be verifiable by automated tests without the user interface. | Testability |
| NFR-07 | Ubiquitous | Every button, tab and switch shall expose an accessibility role and label. | K10 |
| NFR-08 | Ubiquitous | The app shall let a volunteer join an eligible shift with one tap from the dashboard. | Coordinator: "fast" |
| NFR-09 | Event | When a join or cancel is attempted, the app shall show feedback within one second. | Coordinator: "easy" |

**Quality check: requirement smells and ISO/IEC/IEEE 29148:2018.** Every requirement was checked against the smell categories of Femmer et al. (2017, "Rapid quality assurance with Requirements Smells", *Journal of Systems and Software* 123) and the characteristics of ISO/IEC/IEEE 29148:2018. The final audit found and fixed the following:

| Check | Finding | Fix |
|---|---|---|
| Singular (29148) / conjunction smell | FR-13 combined two actions; FR-19 combined two behaviours; FR-16 combined two states | Split into FR-13 + FR-21, FR-19 + FR-22, and FR-16 + FR-23 |
| Implementation-free (29148) | NFR-06 prescribed "pure functions" | Restated as a testability requirement |
| Vague or subjective terms ("fast", "easy", "urgent", "large") | "urgent" and "large" were undefined | Replaced by measurable values: two days (FR-10), 130 % (FR-19), 44 px (NFR-01), 4.5:1 (NFR-03), 1 s (NFR-09), one tap (NFR-08) |
| Loopholes ("if possible") and open-ended terms ("etc.") | None found | – |
| Verifiable (29148) | Every requirement has a test or measurement in Section 8 | – |
| Traceable and necessary (29148) | Every requirement traces to a Kano feature, a case problem or the brief (column *From*) | – |

# 6. Ideas and Chosen Concept

**Scope note.** The project brief specified the solution type: an Expo React Native mobile app with hard-coded data and no backend. The mobile-app concept was therefore given. The comparison below uses the creative-method results to check that this concept, and the options chosen inside it, best fit the persona needs.

From the morphological chart, four complete concepts were combined: **A** "smart spreadsheet" (A-options), **B** "chat bot" (D-options), **C** "PawCare mobile app" (C-options) and **D** "web calendar". They were scored in a weighted decision matrix (Ulrich, Eppinger & Yang, 2020, *Product Design and Development*, 7th ed.). The criteria come from the Kano Must-be features; scores (1–5) are the author's judgement.

| Criterion (persona) | Weight | A | B | C | D |
|---|:-:|:-:|:-:|:-:|:-:|
| Blocks double booking and untrained sign-ups (Coordinator, New) | 25 % | 2 | 4 | 5 | 4 |
| Early, visible empty-shift warnings (Coordinator) | 15 % | 2 | 3 | 5 | 3 |
| Fast join / cancel on a phone (Student, Driver) | 15 % | 2 | 4 | 5 | 2 |
| Cat and vet trip information at hand (Driver, New, Retired) | 15 % | 2 | 2 | 5 | 3 |
| Large text and simple navigation (Retired) | 15 % | 1 | 2 | 4 | 3 |
| Low effort to build and maintain | 15 % | 5 | 2 | 3 | 3 |
| **Weighted total (max 5.00)** | | **2.30** | **2.95** | **4.55** | **3.10** |

**Justified choice: Concept C.** It scores highest because it enforces in software the rules that a spreadsheet or chat cannot: duplicates, overlaps, training and capacity (Must-be K3, K4). It puts cat and trip data on the phone at the moment of the shift (K6, K7), and it can adapt its text size (K10). Concept B was rejected because it keeps users in a message stream, the root of P2, and chat is Reverse for the retired volunteer (K14). C's weakness is build effort; one Expo code base for Android, iOS and web, with no backend, keeps that effort low.

# 7. The App and the Decision Table

PawCare has **three screens** with two-tab navigation (*My shifts*, *Coordinator*). Shift Details opens from any shift card and closes with *Back to shifts*.

1. **Volunteer Dashboard:** welcome header, *Viewing as* card (persona switcher and large-text toggle), urgent warning, *My shifts*, and *Available shifts* with filters. Each card has a capacity bar and **Join shift**, **Cancel my place**, or a disabled button with the reason.
2. **Shift Details:** shift information, a "Can I do this shift?" verdict, required skills (✓/✗), training restrictions, the vet trip card with **Open in maps** / **Call clinic**, and cat profiles with warnings and medication rules.
3. **Coordinator Dashboard:** six statistic tiles, urgent box, cancellations with status, and coverage by day with a "needs people" filter.

The data is hard-coded: 40 volunteers, 30 cats, 19 shifts in the week 14–20 Dec 2026, and two fictional clinics. The app treats 14 Dec 2026 as "today".

**Modular architecture.** Each module has one job, so a screen can change without touching the rules, and the rules can be tested without the UI:

```mermaid arch
flowchart LR
    APP["<b>App.js</b><br/>state + handlers"]
    subgraph SCR["Screens"]
        direction TB
        D["DashboardScreen"]
        S["ShiftDetailsScreen"]
        C["CoordinatorScreen"]
    end
    subgraph CMP["Reusable components"]
        direction TB
        SC["ShiftCard · PersonaSwitcher"]
        UI["ui.js: Button, Badge, Notice,<br/>CapacityBar, Card, Chip"]
    end
    LOG["<b>shiftLogic.js</b><br/>canJoin, joinShift, …<br/>(pure functions)"]
    DATA[("mockData.js")]
    FF["featureFlags.js"]
    APP -- "props + callbacks" --> SCR
    SCR --> CMP
    SCR --> LOG
    APP --> LOG
    LOG --> DATA
    FF -.-> APP
    FF -.-> D
```

Data flows down as props, and events flow up as callbacks: `App.js` passes `shifts`, `volunteer` and the handlers `onJoin`, `onCancel` and `onOpen` to the screens. `ShiftCard` (props `shift`, `volunteer`, `allShifts`, `onJoin`, `onCancel`, `onOpen`) is reused for both *My shifts* and *Available shifts*. The small components in `ui.js` are configured only by props, for example `Button` (`label`, `kind`, `small`, `disabled`, `onPress`) and `Notice` (`tone`, `title`), and are shared by all three screens. The rules in `shiftLogic.js` have no UI, so they are unit-tested directly (NFR-06).

**Feature flags.** `src/config/featureFlags.js` (cf. Hodgson, 2017, "Feature Toggles (aka Feature Flags)", martinfowler.com) switches the two optional Attractive features: `undoCancel` (K11) and `onlyEligibleFilter` (K12). Both are on by default, and test T22 checks this. A web build with both flags off was checked once: the filter chip and the UNDO button disappeared, and joining and cancelling still worked. The MVP core is never flagged.

<div class="shotblock"><div class="shots">
<figure><img src="../documentation/screenshots/01-volunteer-dashboard.png"><figcaption>Volunteer Dashboard (Aino)</figcaption></figure>
<figure><img src="../documentation/screenshots/04-medication-blocked.png"><figcaption>Shift Details: medication refused (Lena)</figcaption></figure>
<figure><img src="../documentation/screenshots/05-vet-trip-details.png"><figcaption>Shift Details: vet trip (Jussi)</figcaption></figure>
<figure><img src="../documentation/screenshots/07-coordinator-dashboard.png"><figcaption>Coordinator Dashboard (Maria)</figcaption></figure>
</div>
<p class="figcap">Figure 7.1 – Screenshots of the web build, captured automatically during the end-to-end test run.</p>
</div>

<div class="shotblock"><div class="phones">
<figure><img src="../documentation/screenshots/A1.PNG"><figcaption>Volunteer Dashboard (Aino, student volunteer)</figcaption></figure>
<figure><img src="../documentation/screenshots/A2.PNG"><figcaption>Coordinator Dashboard</figcaption></figure>
</div>
<p class="figcap">Figure 7.2 – The same two dashboards running in Expo Go on a physical iPhone, captured by the author. They show that the app launched on iOS and that both interfaces rendered with the sample data (40 volunteers, 30 cats, three urgent empty shifts). They are evidence of launch and rendering only: the other features were not tested by hand on the phone. The blue gear button is Expo Go's developer menu and is not part of PawCare.</p>
</div>

**Decision table 7.1 – May this volunteer join this shift?** The rules are checked from left to right and the first match decides; `canJoin()` in `src/logic/shiftLogic.js` uses the same order. Y = true, N = false, – = not evaluated.

| Conditions / actions | R1 | R2 | R3 | R4 | R5 | R6 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| C1 Already assigned to this shift | Y | N | N | N | N | N |
| C2 No free places | – | Y | N | N | N | N |
| C3 Medication shift and volunteer not medication-trained | – | – | Y | N | N | N |
| C4 Missing another required skill | – | – | – | Y | N | N |
| C5 Overlaps one of the volunteer's own shifts | – | – | – | – | Y | N |
| **Action** | Show "on this shift" + Cancel | "Shift full" disabled | Refuse: medication training | Refuse: name skill | Refuse: name overlap | **Join enabled** |
| Requirement / test | FR-05 / T04, E03 | FR-09 / T05 | FR-07 / T06, E06 | FR-08 / T09 | FR-06 / T10 | FR-03 / T03, E02 |

**Decision table 7.2 – UI decisions and their justification.** Every UI element of the three screens is listed with the alternative that was rejected.

| # | UI decision | Rejected alternative | Justification (persona, Kano, requirement) |
|---|---|---|---|
| D1 | Join / Cancel buttons on every card | Separate booking form | Student needs speed; NFR-08 one tap; K2 |
| D2 | Capacity bar **plus** the text "2 of 3 places filled · 1 left" | Bar only | All personas; status not by colour alone (NFR-02); FR-01 |
| D3 | Coverage labels EMPTY / NEEDS PEOPLE / FULL | Colour dots | Coordinator scans quickly; NFR-02, FR-18 |
| D4 | Disabled button **with a reason** | Hide ineligible shifts | New volunteer learns why and what to do; FR-07, FR-08 |
| D5 | Medication shifts blocked for untrained volunteers | Join if a trained volunteer is already on the shift (supervised) | Simplest safe rule for "not permitted alone" (P4, K4); supervision is listed as future work |
| D6 | ✓/✗ skill list and medication box per cat ("Do not give it yourself" / "Not given on this shift") | Generic note | New and Retired volunteers; FR-11, K6 |
| D7 | Red urgent banner at the top of both dashboards | Daily e-mail | Coordinator sees gaps two days ahead, not one (P1); FR-10 |
| D8 | Vet trip card with Open in maps / Call clinic | Address as plain text | Driver uses navigation; K7, K8; FR-12, FR-13, FR-21 |
| D9 | UNDO in the confirmation for 8 s | "Are you sure?" dialog | A dialog slows frequent, intended cancels; Undo fixes mistakes (K11, FR-17) |
| D10 | Large text ×1.3, automatic for profiles that prefer it; the whole 48 px row toggles | Setting in a menu | Must-be for Retired (K10); FR-19, FR-22, NFR-01 |
| D11 | Two tabs and one Back button, no deeper navigation | Drawer menu | Retired volunteer: simple interface |
| D12 | Filters, including "Only shifts I can join" | Scrolling only | Student and New volunteer; K12, FR-20 |
| D13 | Coordinator: six tiles, urgent box, cancellation status, coverage by day | Spreadsheet view | Coordinator wants "easy and fast"; K9; FR-14 to FR-16, FR-23 |
| D14 | Feedback message after every join or cancel | Silent update | Confirms the action within 1 s; NFR-09 |
| D15 | *Viewing as* persona switcher | Login screen | The prototype has no backend; lets evaluators test all five personas. Login is future work |
| D16 | Undo and "Only shifts I can join" behind feature flags, on by default | Hard-wired | Optional Attractive features (K11, K12) can be switched off for a smaller MVP or to compare versions in a test; the core is never flagged |

# 8. Evaluation

| Method | Executed? | Result |
|---|---|---|
| Unit tests of the shift rules and feature flags (`npm test`, T01–T22) | Yes, automated | **22/22 passed** |
| End-to-end UI tests clicking through the web build in headless Chrome (E01–E14) | Yes, automated | **14/14 passed** |
| Feature flags switched off in a web build | Yes, scripted check | Filter chip and UNDO hidden; join and cancel still work |
| Developer inspection (screenshots, consistency review) | Yes, by the author | Found E-2 and E-8 (below) |
| `expo-doctor`; web, Android and iOS exports | Yes | 20/20 checks; all three bundles exported |
| Contrast calculation (WCAG formula) and touch-target measurement (E14) | Yes | Lowest contrast 5.12:1; 104 controls, none below 44 px |
| Launch on a physical iPhone (Expo Go) | Yes, by the author | Volunteer and Coordinator Dashboards rendered (Figure 7.2); no other feature tested on the phone |
| Persona walkthroughs | Yes, **simulated** by the author | See below; no real users took part |
| Usability test with shelter volunteers | **No – not conducted** | A protocol is proposed below |

**Requirements verification.** Every requirement was tested against the app. UT = unit test, E2E = end-to-end test on the running web build.

| Req. | Evidence | Result | Req. | Evidence | Result |
|---|---|---|---|---|---|
| FR-01 | E01: date, time, "x of y places filled" | Pass | FR-17 | E05: "Cancellation undone" | Pass |
| FR-02 | T02 | Pass | FR-18 | E11, E10: coverage labels | Pass |
| FR-03 | T03; E02: 1/3 → 2/3, confirmation | Pass | FR-19 | E09: 26 px → 33.8 px | Pass |
| FR-04 | T11; E04: place freed, coordinator sees it | Pass | FR-20 | T20; E12: 19 → 5 eligible cards | Pass |
| FR-05 | T04; E03: no second Join | Pass | FR-21 | T19; E13: `tel:+358400000001` | Pass |
| FR-06 | T10: overlap refused | Pass | FR-22 | E09: on automatically for Pekka | Pass |
| FR-07 | T06; E06: refused, aria-disabled | Pass | FR-23 | T14: "Replaced" when full | Pass |
| FR-08 | T09: "Training needed: Driving" | Pass | NFR-01 | E14: 104 controls ≥ 44 px | Pass |
| FR-09 | T05 | Pass | NFR-02 | E11: text labels present | Pass |
| FR-10 | T12; E10: urgent 3 → 2 | Pass | NFR-03 | 13 colour pairs, lowest 5.12:1 | Pass |
| FR-11 | T21; E03, E06, E08 | Pass | NFR-04 | Source search: no network calls | Pass |
| FR-12 | T15; E08: address, appointment, pick-up | Pass | NFR-05 | Web, Android and iOS exports | Pass |
| FR-13 | T18; E13: exact maps URL | Pass | NFR-06 | 22 unit tests without UI | Pass |
| FR-14 | E10: 40 volunteers, 30 cats | Pass | NFR-07 | E2E finds controls by role | Pass |
| FR-15 | T13; E10: empty shifts 5 → 4 | Pass | NFR-08 | E02: one tap | Pass |
| FR-16 | T14: "Needs replacement" | Pass | NFR-09 | E02, E04: message < 1 s | Pass |

Limits of this evidence: FR-13 and FR-21 were verified up to the URL hand-over, but a maps app or dialler opening was not observed. The tests ran on the web build, not on a phone. All 32 requirements pass **verification**; none has been **validated** with real users.

**Persona walkthroughs** (cognitive-walkthrough style, Wharton et al., 1994; *simulated by the author* on the running web build, following the E2E steps):

| Persona | Task | Taps | Observation | Problem found |
|---|---|:-:|---|---|
| Coordinator | Find today's gaps and fill one | 4 | The urgent box answers "what needs action" at once; the counts update after a join | Cannot assign or message other volunteers from the app |
| Student | Join a shift, then cancel it | 2 | Fast; bar and *My shifts* update visibly | No direct swap with a named person |
| Retired | Read today's shift and cat notes | 2 | Large text without any setup; warnings stand out | Long pages with large text |
| Driver | Take a vet trip and navigate | 4 | Everything is on one card next to the cat warning | Appointment time is not shown on the dashboard card |
| New | Find a shift she may do | 4–5 | The refusal reason tells her what to do next | The reason text is below the disabled button and can be missed |

<p class="lead"><strong>Build–Measure–Learn loops</strong> (Ries, 2011, <em>The Lean Startup</em>).</p>

| # | Build | Measure (type of evidence) | Learn → change | Evidence after |
|---|---|---|---|---|
| E-2 | Large-text toggle as a small switch; small buttons 40 px | Developer inspection of the first screenshots | Too small for the retired persona → the whole 48 px row toggles; small controls raised to 44 px | E09, E14 pass |
| E-8 | Sample medication at 07:30, while the morning shift said "No medication is given on this shift" | Developer consistency review (QA pass) | The safety text contradicted the data → schedule aligned with the medication shifts; the box says "Not given on this shift" | T21, E03 pass |
| E-10 | 20 px switch inside the 48 px toggle row | **Automated: E14 failed on its first run** | A hidden small target remained → the switch became a visual indicator; the row is the target | E14 passes (104 controls ≥ 44 px) |

All three loops measured the product with automated tests or developer inspection. **Real-user testing was not conducted**, so no loop has yet measured how volunteers actually use PawCare.

Undo (FR-17, D9) was part of the first prototype as a design decision; it is **not** an evaluation result. Open problems for the next iteration: login and shared data, swap requests, supervised medication shifts, and a usability test with real volunteers.

<p class="lead"><strong>Proposed user-testing protocol</strong> (future work – <strong>not executed</strong>).</p>

| Item | Plan |
|---|---|
| Participants | Five shelter volunteers, one per persona role: coordinator, student, retired, driver, new volunteer |
| Set-up | Their own phones with Expo Go; moderated think-aloud session of about 20 minutes each |
| Tasks | The five walkthrough tasks above |
| Measures | Task completion, errors, time per task, comments, and a short ease rating after each task |
| Decision rule | A task that two or more participants cannot complete without help is redesigned |
| Learn | Findings start the next Build–Measure–Learn loop, e.g. switching a flagged feature on or off |

# 9. Reflection

**Comparison with Lecture 2.** Lecture 2 (Nivamo, 2026, *Product Design and Development – Lecture 2*, Savonia; models as reproduced in Cross, 2021, *Engineering Design Methods*, 5th ed.) contrasted the **descriptive** model of **Michael French** with the **prescriptive** models of **Bruce Archer**, the **VDI-Guidelines** and **Lionel March**, and presented the four-stage **Simple design process**. I compared my actual process with these models **retrospectively**, while writing this report; I did not follow any of them formally during development. The honest order of work was: analyse the case brief → build the Expo prototype and its tests → document the analyses (Sections 1–6) and check the prototype against them → refine after evaluation.

| Model (Lecture 2 terms) | Where PawCare matched | Where it did not |
|---|---|---|
| **March** (prescriptive): *Production* describes a design from data and models; *Deduction* analyses and predicts its performance; *Induction* evaluates and refines | **Closest fit.** Production: the first prototype, built directly from the case and the personas. Deduction: requirements and tests predicted behaviour, e.g. T20 "exactly five shifts for Lena", E14 "no control under 44 px". Induction: E14 failed, revealing the 20 px switch (E-10), which was fixed | Induction checked only my own predictions (verification), never the volunteers' needs (validation) |
| **Archer** (prescriptive): *Programming → Data collection → Analysis → Synthesis → Development → Communication* | Programming (P1–P6, three screens, no backend); Development (prototype, 22 + 14 tests); Communication (this report, the repository) | *Data collection* was only the case brief, with no interviews; *Analysis* (functions, EARS) was written after *Development* |
| **French** (descriptive): *Need → Analysis of problem → Statement of problem → Conceptual design → Selected schemes → Embodiment of schemes → Detailing* | Embodiment ("making choices, dropping solutions out": no chat, no backend) and Detailing (rule order, labels, 44 px) | The conceptual stages were documented afterwards, and the scheme was fixed by the brief; feedback never returned to *Analysis of problem* |

The **Simple design process** (*Exploration → Generation ⇄ Evaluation → Communication*) describes my work most simply: three Generation–Evaluation loops (first screenshots, PDF diagram readability, the QA pass). The personas and P1–P6 defined the **problem space**; SCAMPER and the morphological chart mapped the **solution space**; Kano connected the two.

<p class="lead"><strong>What I learned.</strong></p>

- **Behaviour is part of the design, not only the screens.** The most important design decision is invisible: checking medication *before* general skills gives Lena "not trained for medication yet – ask the coordinator" instead of a generic refusal.
- **Personas work as constraints.** Pekka made large text Must-be and automatic; Lena made "explain, don't hide" (D4) the rule for refusals.
- **A requirement is only useful if it can fail.** "Urgent" became testable as "within two days". The mutation check, which deliberately broke the filter and the phone URL, showed that E12, E13 and T19 do fail. Splitting compound requirements in the final audit made each one testable on its own.
- **Checks find design problems, not only bugs.** The medication contradiction (E-8) lived in the sample data, and it would have confused exactly the new volunteer the app is meant to protect.
- **Use the model forward next time.** My process was prototype-first, and I documented the theory afterwards. Lecture 2 recommends a weekly chapter applying one model; I did not keep one. Next time I would plan each iteration with a model and keep that log.
