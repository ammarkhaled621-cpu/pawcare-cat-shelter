---
title: "PawCare – Cat Shelter Shifts"
subtitle: "Design and development of a volunteer shift-planning application"
institution: "Savonia University of Applied Sciences"
course: "Product Design & Development"
student: "Ammar Khalil"
date: "December 2026"
---

> **Note:** extended working version of the report, kept for reference. The submitted report is `PawCare_Report.md` / `PawCare_Report.pdf`. Some requirement IDs were refined in the submitted version (FR-21 to FR-23 added).

# Introduction

This report documents the design and development of **PawCare**, a mobile application prototype for a small cat shelter. The shelter cares for about 30 cats with about 40 volunteers. Today the shelter organises its work with a shared spreadsheet, a WhatsApp group and a coordinator who contacts volunteers by hand. The assignment asked for a product to be designed from the case description, through ideation, personas, Kano analysis, function analysis, requirements, concept selection, a working prototype, evaluation and reflection. The report follows the nine-section structure of the assignment.

The prototype was built with Expo, React Native and JavaScript. It uses local sample data and no backend. The source code, tests and documentation are in the project repository (`pawcare-cat-shelter`).

**Scope and honesty statement.** No interviews, surveys or usability tests with real shelter volunteers were carried out for this assignment. The personas, Kano classifications and walkthroughs come from the case description and the author's own analysis. They are marked as such throughout. The prototype was verified with automated unit tests, automated end-to-end UI tests on the web build, build checks and code inspection. It was not tested on a physical phone. Section 8 separates the tests that were *executed* from the walkthroughs that were *simulated*.

# 1. Ideation

## 1.1 Main problems

The case description names six problems in the shelter's current process. Each has a direct consequence for the volunteers or the cats:

| ID | Problem in the current process | Consequence |
|---|---|---|
| P1 | Empty shifts are discovered too late | Cats may not be fed or cleaned on time. The coordinator has to find someone at the last minute. |
| P2 | About 200 WhatsApp messages a week make shift swaps hard to follow | Information gets lost and nobody knows the current state of the rota. |
| P3 | Double bookings happen while other shifts remain empty | Volunteer time is wasted and the gaps stay open. |
| P4 | New volunteers can sign up for tasks they are not trained for | Safety risk, especially with medication. |
| P5 | Cat-specific information is stored on paper | Warnings, diets and medication instructions are not available where the volunteer needs them. |
| P6 | Drivers sometimes lack clinic addresses and trip information | Missed or late veterinary appointments, and stress for the cats. |

The shelter's activities define when this information is needed: morning feeding and cleaning (07:00–10:00), evening feeding (17:00–19:00), weekend adoption visits, veterinary trips by car and kitten fostering.

## 1.2 Design opportunity

All six problems come from the same root cause. The **state of the rota** (who is on which shift, which places are open, who is allowed to do what) and the **information a shift needs** (cats, medication, clinic) are spread across three channels that do not enforce any rules. A spreadsheet cannot stop a double booking. A WhatsApp thread cannot show that Tuesday evening is still empty. Paper notes are not in the volunteer's pocket.

The design opportunity is therefore:

> *How might we give every volunteer one trustworthy, always-current view of the shifts, which only lets them take shifts they are qualified for and gives them everything they need to know about the cats on that shift?*

A single source of truth with built-in rules can solve P1, P3 and P4 automatically. Linking cat and clinic information to shifts solves P5 and P6. Visible cancellations reduce the need for WhatsApp coordination (P2).

## 1.3 Creative idea-generation methods

The author used two structured idea-generation methods. Both can be applied by one designer, which suits an individual assignment.

### Method 1 – SCAMPER

SCAMPER (Eberle, 1971) asks seven questions about an existing solution: *Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse*. It was applied to the current process (spreadsheet + WhatsApp + coordinator).

| SCAMPER question | Applied to the current process | Generated idea |
|---|---|---|
| **S**ubstitute | Replace the WhatsApp messages about free shifts with something structured | I1 A shift board where free places are visible without reading messages |
| **C**ombine | Combine the spreadsheet (who works when) with the paper cat notes | I2 Each shift shows the cats it involves, with warnings and care instructions |
| **A**dapt | Adapt the "seat selection" idea from ticket booking | I3 Shifts shown as capacity bars ("2 of 3 places filled") with one-tap booking |
| **M**odify / Magnify | Magnify the gaps instead of the full shifts | I4 Red "nobody yet" warning for empty shifts within 48 hours |
| **P**ut to another use | Use the volunteer's training record as a booking rule | I5 Automatic check of required skills; medication shifts locked for untrained volunteers |
| **E**liminate | Eliminate the coordinator's manual counting | I6 Coordinator dashboard with counts of empty shifts, coverage % and cancellations |
| **E**liminate | Eliminate the separate "where is the clinic?" message | I7 Vet trip card with address, phone, appointment, "Open in maps" and "Call clinic" |
| **R**everse | Instead of the coordinator chasing volunteers, volunteers see what is needed | I8 Self-service join/cancel, with cancellations visible to the coordinator immediately |
| **R**everse | Instead of everyone adapting to the app, the app adapts to the user | I9 Large-text mode that switches on automatically for users who prefer it |

### Method 2 – Morphological analysis (morphological chart)

Morphological analysis (Zwicky, 1969) breaks a product into sub-functions and lists alternative solution principles for each. Combining one option per row gives complete concepts. Table 1.2 shows the chart. The concepts built from it are compared in Section 6.

| Sub-function | Option A | Option B | Option C | Option D |
|---|---|---|---|---|
| Show free shifts | Shared spreadsheet | Printed weekly rota | Mobile shift list with capacity bars | Calendar web page |
| Book / cancel | Message the coordinator | Edit spreadsheet cell | One-tap Join / Cancel buttons | Chat bot command |
| Prevent double booking | Coordinator checks manually | Spreadsheet formula warning | Rule engine blocks duplicates & overlaps | – |
| Prevent untrained tasks | Trust the volunteer | Colour codes in spreadsheet | Skill check blocks the booking | Coordinator approval |
| Cat information | Paper folder | Shared document | Cat profile linked to the shift | Photo of the paper notes |
| Vet trip information | WhatsApp message | Note in spreadsheet | Trip card with map and call buttons | Printed sheet in the car |
| Coordinator overview | Read the spreadsheet | Weekly e-mail summary | Live dashboard with coverage indicators | – |
| Accessibility | Default phone settings | Separate "simple" app | Large-text mode in the same app | – |

## 1.4 Generated ideas

Combining both methods gave the following idea pool. Ideas marked ✔ were implemented in the prototype. Ideas marked ○ were kept for future development.

| # | Idea | Source | Status |
|---|---|---|---|
| I1 | Shift board with visible free places | SCAMPER-S, Morph. row 1 | ✔ |
| I2 | Cat profiles linked to shifts | SCAMPER-C, Morph. row 5 | ✔ |
| I3 | Capacity bars and one-tap booking | SCAMPER-A, Morph. rows 1–2 | ✔ |
| I4 | Urgent warning for empty shifts | SCAMPER-M | ✔ |
| I5 | Skill and medication check | SCAMPER-P, Morph. row 4 | ✔ |
| I6 | Coordinator dashboard | SCAMPER-E, Morph. row 7 | ✔ |
| I7 | Vet trip card with maps and call | SCAMPER-E, Morph. row 6 | ✔ |
| I8 | Self-service cancel visible to coordinator | SCAMPER-R | ✔ |
| I9 | Large-text mode | SCAMPER-R, Morph. row 8 | ✔ |
| I10 | Overlap (double-booking) detection | Morph. row 3 | ✔ |
| I11 | Push-notification reminders before a shift | Brainstormed extension | ○ |
| I12 | Direct shift-swap requests between two volunteers | Brainstormed extension | ○ |
| I13 | In-app chat replacing WhatsApp | Brainstormed extension | ✗ rejected (see Kano: Reverse) |
| I14 | Points / leaderboard for volunteers | Brainstormed extension | ✗ rejected (see Kano: Indifferent/Reverse) |

# 2. Personas and Scenarios

The five personas below come from the roles in the case description. Names and details are fictional. They were written by the author and are not based on interviews.

## 2.1 Persona 1 – Maria Virtanen, the Coordinator

| | |
|---|---|
| **Profile** | 45, works part-time, has coordinated the shelter's volunteers for six years. Uses a laptop and a smartphone. |
| **Goals** | Every shift covered by a suitable person; to see problems early; less time spent on WhatsApp. |
| **Needs** | One overview of the whole week; empty shifts flagged clearly; a cancellation list showing whether each one has been replaced. |
| **Frustrations** | Finds empty shifts the evening before; around 200 messages a week; two people turning up for one shift while another is empty. |
| **Limitations** | Limited time (volunteer role); cannot call 40 people every week. |

**Scenario.** On Monday morning Maria opens PawCare and switches to the *Coordinator* tab. A red box says that three shifts in the next two days have nobody yet: Monday evening (medication), Tuesday's vet trip and Tuesday evening. She sees that Olli Karjalainen cancelled Tuesday morning and that the cancellation still *needs replacement*. Maria has medication training, so she takes the Monday evening shift herself. The dashboard immediately shows one empty shift fewer. She sends one targeted message to the trained drivers about the vet trip instead of a general call in the group.

## 2.2 Persona 2 – Aino Korhonen, the Student volunteer

| | |
|---|---|
| **Profile** | 22, nursing student. Her lecture and placement timetable changes every week. Uses her phone for everything. |
| **Goals** | Help when she can; plan shifts around her studies; change plans without causing problems. |
| **Needs** | A quick way to see what is free this week; join or cancel in seconds; to know that cancelling is visible to the coordinator. |
| **Frustrations** | Scrolling long WhatsApp threads to find out whether a swap happened; feeling guilty about cancelling. |
| **Limitations** | Availability is known only a few days ahead; no medication or driving training. |

**Scenario.** On Sunday evening Aino checks her timetable and sees she is free on Tuesday morning. In PawCare she filters *Morning* and taps **Join shift** on Tuesday 07:00–10:00. The card moves to *My shifts* and the capacity bar changes from 1/3 to 2/3. On Monday a placement is moved to Tuesday morning, so she taps **Cancel my place**. She taps by mistake on the wrong card, so she uses **UNDO** and then cancels the correct one. The coordinator sees the open place without any message being sent.

## 2.3 Persona 3 – Pekka Lehtonen, the Retired volunteer

| | |
|---|---|
| **Profile** | 71, retired teacher, volunteers three mornings a week. Uses an older Android phone with a small screen. |
| **Goals** | Keep his regular routine; know exactly what to do with each cat. |
| **Needs** | Large text; few buttons; clear wording; nothing hidden behind gestures. |
| **Frustrations** | Small text and crowded spreadsheets on the phone; fast-moving group chats. |
| **Limitations** | Reduced near vision; less confident with apps; older hardware. |

**Scenario.** Pekka opens PawCare. Because his profile prefers large text, all text is 30 % larger without him changing any setting. He sees *My shifts (1)*: Monday morning. He taps the card and reads that Pippa has kidney disease and must only get her renal diet. Her medication box explains that her fluids are given only on the evening medication shifts, not on his morning shift. Pekka has medication training, so he could take one of those evening shifts. He returns with the large **Back to shifts** button.

## 2.4 Persona 4 – Jussi Mäkinen, the Volunteer driver

| | |
|---|---|
| **Profile** | 38, works shifts at a logistics company and has his own car. Drives cats to the vet two or three times a month. |
| **Goals** | Arrive at the right clinic on time with the right cat and papers. |
| **Needs** | Clinic name, address and phone number; appointment time; which cat and where it is; what to bring; handling warnings. |
| **Frustrations** | Getting only "vet on Thursday, can you drive?" and having to ask for the address; not knowing that a cat bites. |
| **Limitations** | Has little time to look things up; uses the phone in the car (navigation). |

**Scenario.** Jussi filters *Vet / adoption / foster* and opens *Vet trip – dental check-up* on Tuesday. The trip card shows the clinic, its address and phone number, the appointment at 10:15, the pick-up instruction "Collect Viljami from Room C at 09:30", and a list of things to bring. The cat card warns that Viljami is stressed in the car and that the carrier should be covered with a towel. Jussi taps **Join shift**, then **Open in maps** to start navigation.

## 2.5 Persona 5 – Lena Fischer, the New volunteer

| | |
|---|---|
| **Profile** | 29, moved to Kuopio recently and completed the shelter induction on 10 December. Enthusiastic, wants to help as much as possible. |
| **Goals** | Start helping quickly; learn the routines; avoid mistakes. |
| **Needs** | To know which shifts she is allowed to do and why; clear instructions about each cat. |
| **Frustrations** | Not knowing the unwritten rules; embarrassment when told after signing up that she cannot do a task. |
| **Limitations** | **Cannot administer medication independently**; no adoption or fostering training yet. |

**Scenario.** Lena opens PawCare and sees that Monday evening is empty and urgent. The card says *Cannot join – This shift includes giving medication. You are not trained for medication yet – ask the coordinator about training.* She opens the details and sees ✓ Feeding and ✗ Medication (training needed). The *Only shifts I can join* filter then shows her the shifts she can do, and she joins Tuesday morning feeding and cleaning.

## 2.6 Summary of persona needs

| Need | Coordinator | Student | Retired | Driver | New |
|---|:-:|:-:|:-:|:-:|:-:|
| See free shifts and places | ● | ● | ● | ● | ● |
| Fast join / cancel | ○ | ● | ● | ● | ● |
| Early warning of empty shifts | ● | ○ | | | ○ |
| Training / medication guard | ● | | ○ | | ● |
| Cat warnings and care | ○ | ○ | ● | ● | ● |
| Vet trip and clinic info | ○ | | | ● | |
| Large text / simple navigation | | | ● | | ○ |
| Overview, coverage, cancellations | ● | | | | |

● primary need, ○ secondary need.

# 3. Kano Analysis

## 3.1 Method

The Kano model (Kano et al., 1984) sorts product attributes by how their presence and absence affect satisfaction:

- **Must-be (M):** expected. Absence causes strong dissatisfaction; presence does not increase satisfaction.
- **Performance / One-dimensional (P):** the more and the better, the more satisfied the user.
- **Attractive (A):** unexpected delighters. Absence does not cause dissatisfaction.
- **Indifferent (I):** does not matter to the user.
- **Reverse (R):** the user prefers the feature to be absent.

A Kano survey normally asks each user a *functional* question ("How do you feel if the app has X?") and a *dysfunctional* question ("How do you feel if it does not have X?"). The pair of answers is then classified with the standard evaluation table (Table 3.1). Q = questionable (contradictory answer).

**Table 3.1 – Kano evaluation table**

| Functional ↓ / Dysfunctional → | Like | Must-be | Neutral | Live with | Dislike |
|---|:-:|:-:|:-:|:-:|:-:|
| **Like** | Q | A | A | A | P |
| **Must-be** | R | I | I | I | M |
| **Neutral** | R | I | I | I | M |
| **Live with** | R | I | I | I | M |
| **Dislike** | R | R | R | R | Q |

**Important limitation.** No real Kano questionnaire was carried out. The author estimated the most likely functional/dysfunctional answers for each persona from the case description and the persona profiles, then applied Table 3.1. The result is a design hypothesis to check with real volunteers, not a measured result.

## 3.2 Classification per persona

**Table 3.2 – Kano classification of candidate features for the five personas** (estimated)

| # | Feature | Coordinator | Student | Retired | Driver | New |
|---|---|:-:|:-:|:-:|:-:|:-:|
| K1 | List of shifts with date, time and free places | M | M | M | M | M |
| K2 | Join / cancel a shift in the app | P | M | P | P | M |
| K3 | Duplicate and overlap prevention | M | P | P | P | P |
| K4 | Training / medication check before joining | M | I | P | I | M |
| K5 | Warning for empty shifts in the next 2 days | M | A | I | I | A |
| K6 | Cat profile with warnings and care | P | P | M | P | M |
| K7 | Vet trip card with clinic address and phone | P | I | I | M | I |
| K8 | "Open in maps" / "Call clinic" buttons | I | I | I | A | I |
| K9 | Coordinator dashboard (coverage, cancellations) | M | I | I | I | I |
| K10 | Large-text mode | I | I | M | I | I |
| K11 | Undo after cancelling | A | A | A | A | A |
| K12 | "Only shifts I can join" filter | I | A | I | I | A |
| K13 | Push reminder before shift (not implemented) | A | A | P | A | A |
| K14 | In-app group chat | I | I | R | I | I |
| K15 | Points and leaderboard | I | I | R | I | R |

**Example of the reasoning (K4, New volunteer).** Functional: "If the app checks my training before I join, I… *expect it* (Must-be)". Dysfunctional: "If it does not check, I… *dislike it*, because I could make a mistake with a cat's medication." Must-be × Dislike = **M**. For the student, who does not do medication shifts, both answers are likely *Neutral* → **I**.

**Example (K14, Retired volunteer).** A chat inside the app would bring back the message flood he finds stressful. Functional "Dislike", dysfunctional "Like" → **R**.

## 3.3 Prioritisation

The features were prioritised in this order. Must-be features for any persona come first, because missing them causes dissatisfaction. Performance features come next, Attractive features are added if they are cheap, and Reverse features are avoided.

1. **Must-be core (all implemented):** K1, K2, K3, K4, K6, K7, K9, K10. Every persona has at least one Must-be in this set. Leaving out K4 would fail the new volunteer, K7 the driver, K9 the coordinator and K10 the retired volunteer.
2. **Performance (implemented):** capacity bars and counts (part of K1/K2), the quality of the cat information (K6) and the clinic details (K7).
3. **Attractive, low cost (implemented):** K5 urgent warning, K8 maps/call buttons, K11 undo, K12 eligibility filter.
4. **Attractive, high cost (future):** K13 push reminders. These need a backend and a notification service, which are outside the scope of a local prototype.
5. **Rejected:** K14 in-app chat and K15 leaderboard. They are Reverse for at least one persona and Indifferent for the others. They would add complexity and reproduce the WhatsApp problem (P2).

# 4. Function Analysis

## 4.1 Black-box analysis

In a black-box analysis the product is first treated as a closed box. Only the flows that cross its boundary are described (Pahl et al., 2007).

```mermaid
flowchart LR
    I1["Volunteer identity & skills"] --> BB
    I2["Shift plan (date, time, capacity, type)"] --> BB
    I3["Cat records (warnings, care, medication)"] --> BB
    I4["Clinic & vet appointment data"] --> BB
    I5["User actions: join, cancel, undo, filter, large text"] --> BB
    BB[["PawCare<br/>Keep every cat-care shift covered<br/>by a qualified, informed volunteer"]]
    BB --> O1["Updated rota (assignments, places left)"]
    BB --> O2["Feedback: confirmation / reason for refusal"]
    BB --> O3["Warnings: empty & urgent shifts"]
    BB --> O4["Cat and vet-trip information"]
    BB --> O5["Coordinator statistics & cancellation status"]
    BB --> O6["Hand-over to maps app / phone dialler"]
```

**Inputs**

| Input | Type | Source |
|---|---|---|
| Volunteer identity, role, skills, text preference | Information | Volunteer record (mock data) |
| Shift plan: type, date, start, end, capacity, required skills, medication flag, linked cats | Information | Coordinator (mock data) |
| Cat records: warnings, care instructions, medication | Information | Shelter (mock data, previously on paper) |
| Clinic and appointment data | Information | Coordinator (mock data) |
| Join, cancel, undo, filter, open details, change person, toggle large text | Signal / user action | Volunteer or coordinator |

**Outputs**

| Output | Type | Receiver |
|---|---|---|
| Updated assignments and places left | Information | All users |
| Confirmation or refusal with a reason | Signal | The acting user |
| Empty / urgent shift warnings | Signal | Volunteers, coordinator |
| Cat profile, warnings and medication rules | Information | Volunteers on the shift |
| Vet trip card (clinic, address, phone, appointment, items) | Information | Driver |
| Statistics, coverage indicators, cancellation status | Information | Coordinator |
| Map and phone hand-over | Signal | Operating system |

## 4.2 Main function and sub-functions

**Main function:** *Keep every cat-care shift covered by a qualified volunteer who has the information needed for the cats.*

```mermaid
flowchart LR
    MAIN["MAIN FUNCTION<br/>Keep every cat-care shift covered<br/>by a qualified volunteer"]
    A["1 Inform volunteers"]
    B["2 Allocate volunteers to shifts"]
    C["3 Protect cat welfare"]
    D["4 Support coordination"]
    MAIN --> A & B & C & D
    A --> A1["1.1 List shifts by date & time"]
    A --> A2["1.2 Show places left"]
    A --> A3["1.3 Warn about empty shifts"]
    A --> A4["1.4 Filter by type / eligibility"]
    B --> B1["2.1 Join shift"]
    B --> B2["2.2 Cancel shift (+ undo)"]
    B --> B3["2.3 Prevent duplicates & overlaps"]
    B --> B4["2.4 Enforce capacity"]
    C --> C1["3.1 Check required skills"]
    C --> C2["3.2 Block untrained medication"]
    C --> C3["3.3 Show cat warnings & care"]
    C --> C4["3.4 Give vet trip & clinic info"]
    D --> D1["4.1 Count volunteers, cats, shifts"]
    D --> D2["4.2 Show coverage per shift"]
    D --> D3["4.3 Track cancellation status"]
    D --> D4["4.4 Highlight urgent gaps"]
```

*Figure 4.2 – Function decomposition (source: `documentation/function-decomposition.mmd`).*

| Sub-function | Implemented in | Requirement |
|---|---|---|
| 1.1 List shifts | `DashboardScreen.js`, `sortShifts()` | FR-01, FR-02 |
| 1.2 Show places left | `CapacityBar`, `placesLeft()` | FR-01 |
| 1.3 Warn about empty shifts | `isUrgent()`, red notice | FR-10 |
| 1.4 Filter | Filter chips, `canJoin()` | FR-20 |
| 2.1 Join | `joinShift()` | FR-03 |
| 2.2 Cancel + undo | `cancelShift()`, `handleUndo()` | FR-04, FR-17 |
| 2.3 Prevent duplicates / overlaps | `canJoin()` → DUPLICATE, OVERLAP | FR-05, FR-06 |
| 2.4 Enforce capacity | `canJoin()` → FULL | FR-09 |
| 3.1 Check skills | `missingSkills()` | FR-08 |
| 3.2 Block untrained medication | `canJoin()` → MEDICATION | FR-07 |
| 3.3 Cat information | `CatProfile` in `ShiftDetailsScreen.js` | FR-11 |
| 3.4 Vet trip information | Vet trip card, `mapsUrl()`, `telUrl()`, `Linking.openURL` | FR-12, FR-13 |
| 4.1–4.4 Coordination | `CoordinatorScreen.js`, `coordinatorStats()`, `cancellationStatus()` | FR-14 to FR-16, FR-18 |

## 4.3 System boundary diagram

The system boundary separates what the PawCare prototype does from the actors and systems around it. The five personas are outside the boundary and interact with the functions inside it. The maps app and the phone dialler (to call the clinic) are external systems. The WhatsApp group and the spreadsheet are shown outside the boundary, as the channels PawCare replaces for shift management. All functions read and write the same local data store. Authentication, notifications and a shared server database are **outside** the boundary of this prototype.

```mermaid
flowchart LR
    COORD["Coordinator<br/>(Maria)"]
    STUD["Student volunteer<br/>(Aino)"]
    RET["Retired volunteer<br/>(Pekka)"]
    DRV["Volunteer driver<br/>(Jussi)"]
    NEW["New volunteer<br/>(Lena)"]

    subgraph APP["PawCare app – system boundary"]
        F7["Coordinator dashboard:<br/>coverage & cancellations"]
        F1["View & filter shifts"]
        F2["Join shift: capacity,<br/>duplicate & overlap check"]
        F3["Cancel shift + Undo"]
        F8["Large-text mode"]
        F6["Vet trip & clinic info"]
        F4["Training check:<br/>medication permission"]
        F5["Cat profiles:<br/>warnings & care"]
        DATA[("Local data: shifts,<br/>volunteers, cats, clinics")]
    end

    MAPS["Maps app"]
    PHONE["Phone dialler<br/>→ vet clinic"]
    OLD["WhatsApp group &<br/>shared spreadsheet<br/>(replaced for shifts)"]:::out

    COORD --> F7
    STUD --> F1
    STUD --> F2
    STUD --> F3
    RET --> F8
    RET --> F2
    DRV --> F6
    NEW --> F4
    NEW --> F5
    F6 -. opens .-> MAPS
    F6 -. opens .-> PHONE
    APP ~~~ OLD
    classDef out fill:#f5f5f4,stroke:#a8a29e,stroke-dasharray: 5 5,color:#57534e
```

*Figure 4.3 – System boundary diagram.*

## 4.4 Mermaid source code

The diagrams above are produced from Mermaid source files in the repository. The full source of the system boundary diagram (`documentation/system-boundary.mmd`) is reproduced below. The function decomposition source is in `documentation/function-decomposition.mmd`.

```text
flowchart LR
    COORD["Coordinator<br/>(Maria)"]
    STUD["Student volunteer<br/>(Aino)"]
    RET["Retired volunteer<br/>(Pekka)"]
    DRV["Volunteer driver<br/>(Jussi)"]
    NEW["New volunteer<br/>(Lena)"]

    subgraph APP["PawCare app – system boundary"]
        F7["Coordinator dashboard:<br/>coverage & cancellations"]
        F1["View & filter shifts"]
        F2["Join shift: capacity,<br/>duplicate & overlap check"]
        F3["Cancel shift + Undo"]
        F8["Large-text mode"]
        F6["Vet trip & clinic info"]
        F4["Training check:<br/>medication permission"]
        F5["Cat profiles:<br/>warnings & care"]
        DATA[("Local data: shifts,<br/>volunteers, cats, clinics")]
    end

    MAPS["Maps app"]
    PHONE["Phone dialler<br/>→ vet clinic"]
    OLD["WhatsApp group &<br/>shared spreadsheet<br/>(replaced for shifts)"]:::out

    COORD --> F7
    STUD --> F1
    STUD --> F2
    STUD --> F3
    RET --> F8
    RET --> F2
    DRV --> F6
    NEW --> F4
    NEW --> F5
    F6 -. opens .-> MAPS
    F6 -. opens .-> PHONE
    APP ~~~ OLD
    classDef out fill:#f5f5f4,stroke:#a8a29e,stroke-dasharray: 5 5,color:#57534e
```

# 5. Requirements (EARS)

## 5.1 Approach

The requirements are written with the **Easy Approach to Requirements Syntax (EARS)** (Mavin et al., 2009), which uses five patterns:

| Pattern | Template |
|---|---|
| Ubiquitous | The \<system\> shall \<response\>. |
| Event-driven | **When** \<trigger\>, the \<system\> shall \<response\>. |
| State-driven | **While** \<state\>, the \<system\> shall \<response\>. |
| Optional feature | **Where** \<feature is included / applies\>, the \<system\> shall \<response\>. |
| Unwanted behaviour | **If** \<unwanted condition\>, **then** the \<system\> shall \<response\>. |

## 5.2 Functional requirements

| ID | EARS type | Requirement | Source |
|---|---|---|---|
| FR-01 | Ubiquitous | The PawCare app shall display every shift of the current week with its title, date, start and end time, and the number of filled and free places. | P1, P3; all personas |
| FR-02 | Ubiquitous | The PawCare app shall present morning shifts as 07:00–10:00 and evening shifts as 17:00–19:00. | Case |
| FR-03 | Event-driven | When an eligible volunteer selects "Join shift", the PawCare app shall add the volunteer to the shift, reduce the free places by one and show a confirmation message. | P2, P3; Student |
| FR-04 | Event-driven | When an assigned volunteer selects "Cancel my place", the PawCare app shall remove the volunteer from the shift, increase the free places by one and record the cancellation for the coordinator. | P1, P2; Student, Coordinator |
| FR-05 | Unwanted behaviour | If a volunteer tries to join a shift they are already assigned to, then the PawCare app shall reject the request and keep exactly one assignment. | P3 |
| FR-06 | Unwanted behaviour | If a volunteer tries to join a shift that overlaps in time with another of their shifts on the same date, then the PawCare app shall reject the request and name the conflicting shift. | P3 |
| FR-07 | Unwanted behaviour | If a volunteer without medication training tries to join a shift that involves medication, then the PawCare app shall prevent the assignment and state that medication training is required. | P4; New volunteer |
| FR-08 | Unwanted behaviour | If a volunteer lacks a skill required by a shift, then the PawCare app shall disable joining and list the missing training. | P4; New volunteer, Driver |
| FR-09 | State-driven | While a shift has no free places, the PawCare app shall label it "FULL" and disable its join button. | P3 |
| FR-10 | State-driven | While a shift dated today or within the next two days has no assigned volunteers, the PawCare app shall show an urgent empty-shift warning on the volunteer and coordinator dashboards. | P1; Coordinator |
| FR-11 | Event-driven | When a user opens a shift, the PawCare app shall display the profile, warnings, care instructions and medication rules of every cat linked to that shift. | P5; Retired, New |
| FR-12 | Optional feature | Where a shift is a veterinary trip, the PawCare app shall display the clinic name, address, phone number, opening hours, parking, appointment time, purpose, pick-up instructions and items to bring. | P6; Driver |
| FR-13 | Optional feature | Where a shift is a veterinary trip, the PawCare app shall provide an "Open in maps" action that hands the clinic address to the platform's maps service as a maps URL, and a "Call clinic" action that hands the clinic phone number to the phone dialler as a `tel:` URL. | P6; Driver |
| FR-14 | Ubiquitous | The coordinator dashboard shall display the total number of volunteers, total cats, shifts with open places, empty shifts, volunteers assigned this week and the coverage percentage. | P1; Coordinator |
| FR-15 | Event-driven | When an assignment changes, the coordinator dashboard shall show the updated figures without restarting the app. | P1, P2; Coordinator |
| FR-16 | State-driven | While a cancelled shift still has free places, the PawCare app shall show the cancellation as "Needs replacement", and otherwise as "Replaced". | P2; Coordinator |
| FR-17 | Event-driven | When a volunteer selects "Undo" within 8 seconds of cancelling, the PawCare app shall restore the assignment and remove the cancellation record. | P2; Student |
| FR-18 | Ubiquitous | The PawCare app shall show a coverage indicator for every shift with the labels EMPTY, NEEDS PEOPLE or FULL. | P1, P3; Coordinator |
| FR-19 | Optional feature | Where large-text mode is enabled, the PawCare app shall enlarge all text by 30 %, and it shall enable the mode automatically for profiles that prefer large text. | Retired |
| FR-20 | Event-driven | When a volunteer selects the filter "Only shifts I can join", the PawCare app shall hide all shifts the volunteer is not eligible to join. | P4; New, Student |

## 5.3 Non-functional requirements

| ID | EARS type | Requirement | Category |
|---|---|---|---|
| NFR-01 | Ubiquitous | Every interactive control of the PawCare app shall have a touch target at least 44 × 44 px high (primary buttons at least 48 px). | Usability / accessibility |
| NFR-02 | Ubiquitous | The PawCare app shall convey shift status with text in addition to colour. | Accessibility |
| NFR-03 | Ubiquitous | All text colour combinations of the PawCare app shall have a contrast ratio of at least 4.5:1 (WCAG 2.1 AA). | Accessibility |
| NFR-04 | Ubiquitous | The PawCare prototype shall run without a network connection, backend or user account, using only local data. | Constraint |
| NFR-05 | Ubiquitous | The PawCare app shall be buildable for Android and the web with Expo SDK 58 from a single JavaScript code base. | Portability |
| NFR-06 | Ubiquitous | The shift rules shall be implemented as pure functions covered by automated tests. | Maintainability |
| NFR-07 | Ubiquitous | Every button and tab of the PawCare app shall expose an accessibility role and label to screen readers. | Accessibility |
| NFR-08 | Ubiquitous | The PawCare app shall let a volunteer join an eligible shift with one tap from the dashboard. | Efficiency |
| NFR-09 | Event-driven | When a join or cancel is attempted, the PawCare app shall show visible feedback within one second. | Usability |

## 5.4 Alignment with ISO/IEC/IEEE 29148

ISO/IEC/IEEE 29148:2018 lists characteristics of good individual requirements and of a requirement set. The table explains how they were applied.

| 29148 characteristic | How it was applied |
|---|---|
| **Necessary** | Every FR traces to a case problem (P1–P6), a persona or an evaluation finding (column *Source*). Features without such a trace (chat, leaderboard) were left out. |
| **Unambiguous** | EARS fixes the sentence structure. Concrete values are used instead of vague words: "07:00–10:00", "two days", "8 seconds", "30 %", "44 px", "4.5:1". |
| **Singular** | Each requirement states one behaviour. Join (FR-03) and cancel (FR-04) are separate, as are the different refusal reasons (FR-05 to FR-08). |
| **Feasible** | All requirements were implemented in the prototype within the given constraints (no backend). |
| **Verifiable** | Each requirement names an observable result, and Section 8 gives the test method and result for each ID. |
| **Correct / Conforming** | Uses the case's terminology (shifts, medication, vet trip) and the EARS templates. |
| **Implementation-free** | Requirements describe behaviour, not code. Function names appear only in the traceability tables. |
| **Complete & consistent (set)** | Every sub-function in Figure 4.2 has at least one requirement. The decision table (Section 7) shows that the refusal rules FR-05 to FR-09 do not overlap. |
| **Traceable** | Unique IDs (FR-xx, NFR-xx), plus a traceability table (5.5) linking problem → requirement → code → test. |

## 5.5 Requirements traceability table

| Problem | Persona | Requirement(s) | Implementation | Test(s) |
|---|---|---|---|---|
| P1 Empty shifts found too late | Coordinator | FR-10, FR-14, FR-15, FR-18 | `isUrgent`, `coordinatorStats`, `CoordinatorScreen` | T12, T13, E01, E10, E11 |
| P2 Swaps lost in WhatsApp | Student, Coordinator | FR-03, FR-04, FR-16, FR-17 | `joinShift`, `cancelShift`, `cancellationStatus`, Undo | T03, T11, T14, E02, E04, E05 |
| P3 Double bookings / empty shifts | All | FR-01, FR-05, FR-06, FR-09 | `canJoin` (DUPLICATE, OVERLAP, FULL) | T04, T05, T10, E03 |
| P4 Untrained sign-ups | New volunteer | FR-07, FR-08, FR-20 | `canJoin` (MEDICATION, SKILL), filter | T06–T09, T20, E06, E07, E12 |
| P5 Cat info on paper | Retired, New | FR-11 | `CatProfile` | T16, T21, E03, E06 |
| P6 Drivers lack clinic info | Driver | FR-12, FR-13 | Vet trip card, `mapsUrl`, `telUrl`, `Linking.openURL` | T15, T18, T19, E08, E13 |
| Accessibility | Retired | FR-19, NFR-01 to NFR-03, NFR-07 | `ScaleContext`, `ui.js` | E09, contrast check |

# 6. Ideas and Chosen Concept

**Scope note.** The project brief for this assignment specified the solution type: a mobile application built with Expo, React Native and JavaScript, using local sample data and no backend. The mobile-app concept (Concept C below) was therefore given, not chosen. This section documents the alternative concepts that the creative methods produce, and uses a weighted decision matrix to check, retrospectively, that the specified concept fits the persona needs. It is not a record of an open selection between equal options (see also Section 9.2.1).

## 6.1 Results of the two creative methods

SCAMPER (Section 1.3) produced nine ideas (I1–I9), each a change to the current process. The morphological chart produced the solution space for eight sub-functions. Combining one option per row gives the four alternative concepts below.

| Sub-function | Concept A "Smart spreadsheet" | Concept B "Chat bot" | Concept C "PawCare mobile app" | Concept D "Web calendar" |
|---|---|---|---|---|
| Show free shifts | Spreadsheet | Bot lists shifts on request | Mobile list + capacity bars | Desktop calendar |
| Book / cancel | Edit a cell | Chat command | One-tap buttons | Click and form |
| Double booking | Formula warning | Bot checks | Rule engine blocks | Server check |
| Training check | Colour code | Bot checks | Skill check blocks | Coordinator approval |
| Cat info | Separate tab | Bot sends text | Cat profiles in shift | Linked document |
| Vet trip info | Note in cell | Bot message | Trip card + maps/call | Calendar note |
| Overview | Read the sheet | Weekly summary | Live dashboard | Calendar colours |
| Accessibility | Phone zoom | Phone settings | Built-in large text | Browser zoom |

## 6.2 Comparison of concepts

The concepts were scored with a weighted decision matrix (Ulrich et al., 2020). The criteria come from the persona needs (Section 2.6) and the Kano Must-be features. Weights add up to 100 %. Scores run from 1 (poor) to 5 (excellent) and are the author's judgement.

| Criterion (persona) | Weight | A Spreadsheet | B Chat bot | C Mobile app | D Web calendar |
|---|:-:|:-:|:-:|:-:|:-:|
| Prevents double booking and untrained sign-ups (Coord., New) | 25 % | 2 | 4 | 5 | 4 |
| Early, visible empty-shift warnings (Coord.) | 15 % | 2 | 3 | 5 | 3 |
| Fast join / cancel on the phone (Student, Driver) | 15 % | 2 | 4 | 5 | 2 |
| Cat and vet-trip information at hand (Driver, New, Retired) | 15 % | 2 | 2 | 5 | 3 |
| Easy for older users: large text, simple navigation (Retired) | 15 % | 1 | 2 | 4 | 3 |
| Low effort to build and maintain (shelter) | 15 % | 5 | 2 | 3 | 3 |
| **Weighted total (max 5.00)** | | **2.30** | **2.95** | **4.55** | **3.10** |

Concept C scores 0.25×5 + 0.15×5 + 0.15×5 + 0.15×5 + 0.15×4 + 0.15×3 = 4.55.

## 6.3 Selected concept and justification

**Concept C, the PawCare mobile app**, is the concept specified by the project brief and implemented in the prototype. The matrix in 6.2 confirms that it also scores highest against the persona needs. Its features address each persona's needs:

- **Coordinator:** the rules that a spreadsheet cannot enforce (duplicates, overlaps, training, capacity) are applied automatically, and a live dashboard replaces manual counting. These are the Kano Must-be features K3, K4 and K9.
- **Student volunteer:** join and cancel take one tap, and Undo protects against mistakes. Cancellations reach the coordinator without a message.
- **Retired volunteer:** large text is built in and switches on automatically. There are only two tabs and a large Back button. Chat (Kano Reverse) is deliberately left out.
- **Volunteer driver:** all clinic and trip information is on one card, with buttons that hand over to maps and the phone.
- **New volunteer:** the medication rule cannot be bypassed, and the app explains why and what to do instead.

Concept C scores lowest on build effort, because an app is more work than a spreadsheet. The prototype keeps this cost low with a single JavaScript code base (Expo) for Android, iOS and web, and no backend at this stage. Concept B (chat bot) was rejected because it keeps users inside a chat stream, which is the root of problem P2 and is Reverse for the retired volunteer.

# 7. The App and the Decision Table

## 7.1 Application overview

PawCare is an Expo (SDK 58) React Native application written in JavaScript. All state is kept in `App.js` with React `useState`. The three screens receive data and callbacks as props. The shift rules are pure functions in `src/logic/shiftLogic.js`, which keeps them independently testable. The sample data (`src/data/mockData.js`) contains 40 volunteers, 30 cats, 19 shifts in the week 14–20 December 2026 (morning, evening, adoption, vet and foster shifts), two clinics and two earlier cancellations. The clinic names, addresses and phone numbers are fictional. The prototype treats 14 December 2026 as "today", so the demonstration is the same every time.

The *Viewing as* card lets an evaluator switch between the five personas. In a production version this would be replaced by login (see Section 8.5).

## 7.2 Screen 1 – Volunteer Dashboard

<img src="../documentation/screenshots/01-volunteer-dashboard.png" alt="Volunteer dashboard" width="260"> <img src="../documentation/screenshots/02-after-join.png" alt="After joining a shift" width="260">

*Figure 7.1 – Volunteer dashboard (left) and the same screen after joining a shift (right).*

- **Welcome header** with the volunteer's first name and today's date.
- **Viewing as** card with the persona switcher and the large-text toggle.
- **Urgent banner** listing shifts in the next two days that have nobody yet (FR-10).
- **My shifts (n)**: the current assignments, each with **Cancel my place** (FR-04).
- **Available shifts** with the filter chips *All / Morning / Evening / Vet, adoption, foster / Only shifts I can join* (FR-20).
- Each **shift card** shows type, coverage label (EMPTY, NEEDS PEOPLE, FULL), date, time, a capacity bar with "x of y places filled · z left", the required skills and **Join shift**. If the volunteer cannot join, the card shows a disabled button and the reason (FR-05 to FR-09).

## 7.3 Screen 2 – Shift Details

<img src="../documentation/screenshots/04-medication-blocked.png" alt="Medication restriction" width="260"> <img src="../documentation/screenshots/04b-cat-profiles-medication-warning.png" alt="Cat profiles" width="260">

*Figure 7.2 – Shift details for the new volunteer: medication restriction (left) and cat profiles with warnings (right).*

<img src="../documentation/screenshots/05-vet-trip-details.png" alt="Vet trip" width="260"> <img src="../documentation/screenshots/05b-vet-trip-clinic-and-cat.png" alt="Clinic information" width="260">

*Figure 7.3 – Vet trip details for the driver.*

- Shift information, coverage, team members, and **Join** / **Cancel**.
- **Can I do this shift?**: a plain-language verdict, a ✓/✗ list of required skills and a **Training restrictions** box (FR-07, FR-08).
- **Veterinary trip** card (vet shifts only): clinic, address, phone, opening hours, parking, appointment, purpose, pick-up, items to bring, **Open in maps** and **Call clinic** (FR-12, FR-13).
- **Cats on this shift**: each cat with red warning boxes, care instructions and a medication box (FR-11). The box depends on the shift and the volunteer (Table 7.3).

## 7.4 Screen 3 – Coordinator Dashboard

<img src="../documentation/screenshots/07-coordinator-dashboard.png" alt="Coordinator dashboard" width="260"> <img src="../documentation/screenshots/07b-coordinator-coverage.png" alt="Coverage list" width="260">

*Figure 7.4 – Coordinator dashboard: statistics, urgent box and cancellations (left), and shift coverage by day (right).*

- Six **stat tiles**: total volunteers (40), total cats (30), shifts with open places, empty shifts, volunteers assigned this week and coverage % (FR-14).
- **Action needed** box for urgent empty shifts (FR-10).
- **Cancellations** with their status, NEEDS REPLACEMENT or REPLACED (FR-16).
- **Shift coverage** grouped by day, with a coloured side bar, a text label, a capacity bar and assigned names (FR-18). A filter shows only shifts that need people.

## 7.5 Decision table

Table 7.1 is the decision table for the central rule of the app: *may this volunteer join this shift?* The rules are checked from left to right, and the first matching rule decides. The same order is used in `canJoin()`.

**Table 7.1 – Join-shift decision table** (Y = true, N = false, – = not evaluated)

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 | R6 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| C1 Already assigned to this shift | Y | N | N | N | N | N |
| C2 No places left | – | Y | N | N | N | N |
| C3 Medication shift and volunteer not medication-trained | – | – | Y | N | N | N |
| C4 Missing another required skill | – | – | – | Y | N | N |
| C5 Overlaps another own shift that day | – | – | – | – | Y | N |
| A1 Show "You are on this shift" + Cancel | X | | | | | |
| A2 Disabled "Shift full" | | X | | | | |
| A3 Refuse: medication training required | | | X | | | |
| A4 Refuse: list missing training | | | | X | | |
| A5 Refuse: name overlapping shift | | | | | X | |
| A6 Enable Join → add volunteer, places −1, confirm | | | | | | X |
| **Requirement** | FR-05 | FR-09 | FR-07 | FR-08 | FR-06 | FR-03 |
| **Verified by** | T04, E03 | T05 | T06, E06 | T09 | T10 | T03, E02 (filter: T20, E12) |

Medication (C3) is checked **before** the general skill check (C4) on purpose. A medication shift also lists *medication* as a required skill, so C4 would refuse it too. C3 gives the new volunteer a more specific and safer explanation.

**Table 7.2 – Coverage indicator**

| Condition | Label | Colour | Additional rule |
|---|---|---|---|
| 0 assigned | EMPTY | red | + URGENT if within 2 days (FR-10) |
| 1 … capacity − 1 | NEEDS PEOPLE | amber | – |
| = capacity | FULL | green | join disabled (FR-09) |

**Table 7.3 – Medication box on a cat profile**

| Shift involves medication? | Volunteer medication-trained? | Message shown | Verified by |
|---|---|---|---|
| No | – | "Not given on this shift. Only medication-trained volunteers give it on the medication shifts." (blue) | E03 |
| Yes | Yes | "You are trained to give this medication. Record it in the medication log." (amber) | E14 |
| Yes | No | "Only medication-trained volunteers may give this. Do not give it yourself." (red) | E06 |

## 7.6 UI decisions mapped to personas and requirements

| # | UI decision | Persona(s) | Problem | Requirement(s) |
|---|---|---|---|---|
| D1 | Join / Cancel directly on every card (one tap) | Student, all | P2, P3 | FR-03, FR-04, NFR-08 |
| D2 | Capacity bar **and** "2 of 3 places filled · 1 left" | All | P3 | FR-01, NFR-02 |
| D3 | Red "nobody yet" banner on both dashboards | Coordinator, all | P1 | FR-10 |
| D4 | Disabled button with reason instead of hiding the shift | New | P4 | FR-07, FR-08 |
| D5 | ✓/✗ skill list + Training restrictions box | New | P4 | FR-07, FR-08 |
| D6 | Red warning boxes, "Do not give it yourself" medication box | New, Retired | P5 | FR-11 |
| D7 | Vet trip card with maps and call buttons | Driver | P6 | FR-12, FR-13 |
| D8 | Large text ×1.3, automatic for the profile; whole row is the toggle | Retired | – | FR-19, NFR-01 |
| D9 | Only two tabs and one Back button | Retired | – | NFR-08 |
| D10 | Stat tiles, urgent box, cancellation status, coverage by day | Coordinator | P1–P3 | FR-14 to FR-18 |
| D11 | UNDO in the message for 8 s after cancelling | Student | P2 | FR-17 |
| D12 | "Only shifts I can join" filter | Student, New | P4 | FR-20 |

## 7.7 Important design decisions

1. **Explain refusals instead of hiding options (D4).** Hiding medication shifts from the new volunteer would be simpler, but she would not understand why the list differs from what others see, and would not learn that training is the way forward. A visible but disabled button with a reason supports learning.
2. **Text plus colour (D2, Table 7.2).** Coverage is never shown by colour alone, so the status is still readable for colour-blind users and on older, low-quality screens (NFR-02, WCAG 1.4.1).
3. **One shared state and pure rules.** All screens read from the same `shifts` state. A join on Screen 1 therefore updates Screen 3 at once (FR-15), and the rules can be tested without a user interface (NFR-06).
4. **No chat (Kano K14 = Reverse).** Communication about shifts is replaced by *state* (who is on which shift, which cancellations need replacement) rather than moved into a new message stream.
5. **Two-tab navigation.** Shift details open on top of the current tab and close with a large Back button (or the Android back button). There is no deep navigation in which the retired volunteer could get lost.

# 8. Evaluation

## 8.1 Evaluation methods – executed and simulated

| Method | Type | Executed? |
|---|---|---|
| Automated unit tests of the shift rules (21 tests, `npm test`) | Actual test | **Yes** – 21/21 passed |
| Automated end-to-end UI tests on the exported web build in headless Chrome (14 scenarios, `scripts/e2e-web.mjs`) | Actual test | **Yes** – 14/14 passed |
| Mutation check: deliberately broken filter and phone URL, to confirm the new tests can fail | Actual test | **Yes** – E12, E13 and T19 failed as expected; code restored and all tests re-run |
| Build checks: `expo-doctor`, `expo export` (web, Android, iOS), `expo start` | Actual test | **Yes** – all passed |
| Contrast calculation (WCAG formula); touch-target heights measured in the running app (E14) | Actual check | **Yes** – all passed (E14 failed on its first run, see E-10) |
| Persona walkthroughs (cognitive-walkthrough style, Wharton et al., 1994) | **Simulated** by the author | Yes, but no real users took part |
| Test on a physical phone with Expo Go | Actual test | **No** – no device available |
| Usability test with shelter volunteers | Actual test | **No** – outside the assignment's scope |

The full output is in `documentation/testing-checklist.md`.

## 8.2 Requirements verification table

Method: **UT** = automated unit test, **E2E** = automated UI test on the running web build, **CI** = code inspection, **CALC** = calculation, **BUILD** = build tool.

| Req. | Verification method | Evidence | Result |
|---|---|---|---|
| FR-01 | E2E | E01: shifts with date, time and "x of y places filled" visible | **Pass** |
| FR-02 | UT | T02: all morning shifts 07:00–10:00, all evening shifts 17:00–19:00 | **Pass** |
| FR-03 | UT + E2E | T03; E02: message, "My shifts (1)", 1/3 → 2/3 | **Pass** |
| FR-04 | UT + E2E | T11; E04: capacity restored, cancellation shown to coordinator | **Pass** |
| FR-05 | UT + E2E | T04 (code DUPLICATE, one assignment); E03 (no Join offered) | **Pass** |
| FR-06 | UT | T10: overlapping Tuesday shifts refused with code OVERLAP | **Pass** (UI message not exercised by E2E) |
| FR-07 | UT + E2E | T06; E06: refusal text, `aria-disabled=true` | **Pass** |
| FR-08 | UT | T09: "Training needed: Driving" | **Pass** |
| FR-09 | UT | T05 (code FULL); the disabled "Shift full" button is visible in screenshot 01 (visual inspection, not an automated assertion) | **Pass** |
| FR-10 | UT + E2E | T12; E01, E10: banner and urgent count 3 → 2 | **Pass** |
| FR-11 | UT + E2E | T21 (medication schedule consistent with shifts); E03, E06, E08: warnings, care and the correct medication box (Table 7.3) shown | **Pass** |
| FR-12 | UT + E2E | T15; E08: address, appointment, pick-up, items | **Pass** |
| FR-13 | UT + E2E | T18, T19: exact maps URLs (Google Maps for Android/web, Apple Maps for iOS) and `tel:+358400000001`. E13: tapping the buttons in the running app passed exactly these URLs to `window.open` and to a `tel:` navigation. The OS hand-over (maps app / dialler actually opening) was **not** observed: headless Chrome cannot show it and no phone was available. | **Pass** (URL hand-over); OS hand-over not tested |
| FR-14 | E2E | E10: 40 volunteers, 30 cats, 6 tiles | **Pass** |
| FR-15 | UT + E2E | T13; E10: empty shifts 5 → 4 after a join | **Pass** |
| FR-16 | UT | T14: Needs replacement → Replaced | **Pass** |
| FR-17 | E2E | E05: "Cancellation undone", back on shift | **Pass** |
| FR-18 | E2E | E11 and screenshot 07b: EMPTY, NEEDS PEOPLE, FULL | **Pass** |
| FR-19 | E2E | E09: font 33.8 px = 26 px × 1.3, automatic for Pekka; tapping the row toggles 26 px ↔ 33.8 px | **Pass** |
| FR-20 | UT + E2E | T20: filter rule leaves exactly s3, s4, s6, s11, s16 for the new volunteer. E12: with the chip on, 19 cards → 5; no medication, vet, adoption, foster, full or "Cannot join" cards; 19 again when switched off | **Pass** |
| NFR-01 | E2E | E14: heights of 104 rendered controls on all three screens, including the persona list and the UNDO message; none below 44 px (after fixes E-9 and E-10) | **Pass** |
| NFR-02 | E2E + CI | Labels EMPTY / NEEDS PEOPLE / FULL present (E11) | **Pass** |
| NFR-03 | CALC | 13 colour pairs, lowest 5.12:1 | **Pass** |
| NFR-04 | CI | No `fetch`, XHR or WebSocket in the source | **Pass** |
| NFR-05 | BUILD | Web and Android exports succeeded (an iOS bundle also compiled, but the app was not run on iOS) | **Pass** (Android, web) |
| NFR-06 | UT | 21 tests against pure functions | **Pass** |
| NFR-07 | E2E + CI | Buttons found by role in E2E; `accessibilityRole` set in shared components | **Pass** |
| NFR-08 | E2E | E02: one tap on "Join shift" | **Pass** |
| NFR-09 | E2E | Messages found 300 ms after the tap (E02, E04) on the test machine | **Pass** (desktop only) |

**Summary:** all 29 requirements have executed evidence: automated unit or UI tests, a contrast calculation (NFR-03) or an automated search of the source code (NFR-04). One part was not tested: the final OS hand-over of FR-13 (the maps app or dialler actually opening) could not be observed without a physical device. None of the results replace testing on a real phone or with real users.

## 8.3 Persona walkthroughs (simulated)

The walkthroughs below were carried out as expert walkthroughs on the running web build, following the same steps as the automated E2E script and its screenshots. Each followed a task for one persona and asked the cognitive-walkthrough questions: *Will the user know what to do? Will they see the control? Will they understand the feedback?* They are **not** user tests. The observations are the author's expert judgement.

| Persona | Task | Steps (taps) | Observation | Issue found |
|---|---|---|---|---|
| Coordinator (Maria) | Find out what needs action today and fill one gap | Change person → Coordinator tab → read box → My shifts → Join (4) | The urgent box answers "what needs action" at once. After the join, the dashboard updated (5 → 4 empty). | Maria cannot assign *another* volunteer or message the drivers from the app. She still has to leave the app to ask Jussi. |
| Student (Aino) | Join Tuesday morning, then cancel because plans changed | Join (1) → Cancel my place (1) | Fast. The capacity bar and "My shifts" update visibly. | Without Undo, one mistaken tap would remove her immediately, and she would have to find the shift and join again. This risk was identified while designing the cancel flow, so Undo is part of the prototype. **→ Improvement 1 (Undo)**. There is no direct way to *swap* with a named person. |
| Retired (Pekka) | Check today's shift and Pippa's instructions | Open app (large text on) → tap card → scroll (2) | Text is large without any setup. Warnings stand out as red boxes. | Pages get long with large text, and the details screen needs a lot of scrolling before the cats appear. The large-text switch itself was a small control. **→ Improvement 2** |
| Driver (Jussi) | Take the Tuesday vet trip and navigate to the clinic | Filter Vet → View details → Join → Open in maps (4) | All required information is on one card. The cat warning is next to it. | The appointment time is not shown on the dashboard card, so it has to be opened. |
| New (Lena) | Find a shift she is allowed to do | Read card → View details → Back → "Only shifts I can join" → Join (4–5) | Refusal text is clear and suggests the next step (ask the coordinator about training). | The reason text sits below the disabled button and could be missed. The filter is not suggested automatically. |

## 8.4 Problems identified

| # | Problem | Severity | Status |
|---|---|---|---|
| E-1 | Risk that an accidental "Cancel my place" cannot be undone (Student) | Medium | **Addressed in design** – Undo (FR-17), verified by E05 |
| E-2 | The large-text switch was a small control, hard to hit for the retired persona | Medium | **Fixed** – the whole 48 px row is now the toggle; small buttons and chips raised from 40 to 44 px |
| E-3 | The persona switcher is not real authentication; anyone can view the coordinator screen | High for production, n/a for prototype | Open – needs login and roles |
| E-4 | Data is not saved; reloading the app resets it, and changes are not shared between phones | High for production | Open – needs a shared backend |
| E-5 | No direct swap request between two named volunteers (case problem P2 is only partly solved) | Medium | Open – future feature |
| E-6 | The coordinator cannot assign or contact volunteers from the dashboard | Medium | Open – future feature |
| E-7 | Long pages in large-text mode | Low | Open – could add a compact "today" view |
| E-8 | *Found in the QA pass:* a cat's medication was due in the morning (07:30), yet the morning shift said "No medication is given on this shift" | High (safety message contradicted itself) | **Fixed** – the sample medication schedule now matches the medication shifts, and the medication box says "Not given on this shift" on other shifts (Table 7.3); verified by T21 and E03 |
| E-9 | *Found in the QA pass:* the UNDO button was about 42 px high, below NFR-01 | Low | **Fixed** – 44 px |
| E-10 | *Found by test E14:* the small switch graphic inside the large-text row could still be tapped and was only 20 px high | Low | **Fixed** – the switch is now a visual indicator only, and the 48 px row is the target; E14 and E09 pass |

## 8.5 Concrete improvements

**Improvement 1 – Undo for cancellations (implemented).** *Problem:* when the cancel flow was designed for the student persona, it was clear that one mistaken tap on **Cancel my place** would remove the volunteer immediately. Getting back requires finding the shift again, and the place might be taken in the meantime. A confirmation dialog would slow down the frequent, intended cancellations. *Change:* after a cancellation the message shows an **UNDO** button for 8 seconds. Undo re-joins through the normal `joinShift()` rules and removes the cancellation record. *Verification:* end-to-end test E05 passed.

**Improvement 2 – Larger touch target for large text (implemented).** The whole "Large text" row (minimum 48 px) now toggles the setting, and it is announced as a *switch* to screen readers. The small switch graphic inside it is a visual indicator only (E-10). All small buttons, chips and the UNDO button are at least 44 px (NFR-01, measured by E14).

**Recommended next improvements:** (1) login with roles and a shared database (E-3, E-4); (2) a swap request flow, "offer my place to…", so that P2 is fully solved without WhatsApp (E-5); (3) push reminders the day before a shift and to the coordinator when an urgent gap appears (Kano K13); (4) a usability test with 5–8 real volunteers, including at least one older volunteer on their own phone.

# 9. Reflection

## 9.1 The design process as it actually happened

The PawCare process was **iterative and prototype-first, not linear**. This report presents its results in a logical order: problems, ideas, personas, priorities, functions, requirements, concept, application and evaluation. That order makes the reasoning easy to follow, but it is not the order in which the work was done. In practice the case brief was analysed first, then the Expo prototype was built and tested. The formal analyses (SCAMPER, the morphological chart, Kano, function analysis, EARS requirements and the weighted decision matrix) were written up afterwards and used to check the prototype. Evaluation then led to three rounds of refinement. Section 9.2.1 documents this order and Section 9.2.6 lists the refinements.

The sections still form a valid **chain of rationale**: they explain *why* each part of the app exists, even though they do not record *when* it was produced. For example, the medication check traces back through problem P4, the new-volunteer persona, Kano feature K4 (Must-be), sub-function 3.2, requirement FR-07 and decision rule R3 to tests T06 and E06.

## 9.2 Comparison with the Lecture 2 design models

Lecture 2 (Nivamo, 2026) presented the **Simple design process** and distinguished **descriptive** models (solution-oriented), represented by **Michael French's model**, from **prescriptive** models (method-oriented), represented by **Bruce Archer's model**, the **VDI-Guidelines model** and **Lionel March's model**. The lecture's diagrams are taken from Cross (2021, Chapter 3). This section compares PawCare in depth with French, Archer and March, and briefly with the Simple design process and the VDI-Guidelines model. The stage names are those used on the lecture slides.

The comparison is **retrospective**. It was made while writing this section; the models were not used to steer the work while the prototype was being built.

### 9.2.1 Two timelines: development and report writing

**Table 9.1 – When the documented activities actually took place**

| Activity | When it took place | Evidence |
|---|---|---|
| Analysis of the case brief: problems P1–P6, the five personas, shelter activities and times | During development, before coding. It decided the data model: skills, the medication flag, vet trip data and the large-text preference. | `src/data/mockData.js`, Section 1.1 |
| First Expo prototype: three screens, shift rules as pure functions, Undo after cancelling | During development | `App.js`, `src/logic/shiftLogic.js` |
| First automated tests: 17 unit tests and 11 end-to-end tests, plus screenshots | During development | `tests/`, `scripts/e2e-web.mjs` |
| First refinement after reviewing the screenshots (Section 9.2.6) | During development | Section 8.4 (E-2) |
| Formal write-up of SCAMPER, the morphological chart, persona profiles and scenarios, Kano, function analysis, EARS requirements, the weighted decision matrix and the decision tables | **While writing the report, after the first prototype existed** | Sections 1–7 |
| QA pass: tests T18–T21 and E12–E14, mutation check, consistency review and fixes | After the first version of the report | Commit `018ecb4`, Sections 8.2 and 8.4 |
| This comparison with the Lecture 2 models | **Retrospective**, while writing Section 9 | – |

The formal analyses therefore did not come *before* the prototype in time. They make the design reasoning explicit, and they were used to check it: every EARS requirement became a row of the verification table (Section 8.2). The project brief also fixed the medium as an Expo React Native mobile app (Section 6), so concept selection was not an open choice.

### 9.2.2 Michael French's model (descriptive)

In French's model, as shown in Lecture 2, **circles** are outputs or reached stages (*Need*, *Statement of problem*, *Selected schemes*, *Working drawings, etc.*). **Rectangles** are activities (*Analysis of problem*, *Conceptual design*, *Embodiment of schemes*, *Detailing*). **Feedback** runs from *Conceptual design* and *Embodiment of schemes* back to *Analysis of problem*. A *scheme* is a broad solution, and *embodiment* means making choices and dropping solutions out (Nivamo, 2026; French, 1985).

**Table 9.2 – PawCare mapped to French's model**

| French stage | PawCare activity and evidence | Match |
|---|---|---|
| Need (output) | Case brief: about 40 volunteers and 30 cats, coordinated through a spreadsheet, WhatsApp and a coordinator | Yes |
| Analysis of problem (activity) | Problems P1–P6 and the five personas (Sections 1.1, 2) | Partly: based on the case text only, with no field data |
| Statement of problem (output) | Design opportunity, "How might we…" (Section 1.2); requirements FR-01–FR-20 and NFR-01–NFR-09 (Section 5) | In content, yes. In time, no: the EARS requirements were written after the prototype. |
| Conceptual design (activity) | SCAMPER ideas I1–I14, morphological chart, concepts A–D (Sections 1.3, 1.4, 6.1) | Documented retrospectively; the medium was fixed by the brief |
| Selected schemes (output) | Concept C, weighted score 4.55 (Section 6.2) | A retrospective check, not an open selection |
| Embodiment of schemes (activity) | "Dropping solutions out": no chat and no leaderboard (Kano Reverse), no backend. Choices made: one shared state in `App.js`, pure rules in `shiftLogic.js`, three screens (Section 7.1). | Yes |
| Detailing (activity) | Order of the checks in the decision table (medication before general skills); status shown as text as well as colour; 44 px targets; plain-language refusal messages (Sections 7.5–7.7) | Yes. Most of the iteration happened here. |
| Working drawings, etc. (output) | The software equivalent: source code, sample data, tests and the public repository | Yes |

French's model describes the **structure of this report** well. It describes the **actual order of work** less well. Every executed feedback loop in PawCare returned to *Embodiment of schemes* or *Detailing*. None reached *Analysis of problem*, because no new outside information, such as user feedback, arrived to justify it.

### 9.2.3 Bruce Archer's model (prescriptive)

Lecture 2 defines Archer's six stages as follows (Nivamo, 2026; Archer, 1965):

- **Programming:** establish issues and propose actions.
- **Data collection:** collect, classify and store data.
- **Analysis:** identify sub-problems and prepare performance specifications.
- **Synthesis:** outline design proposals.
- **Development:** prototype designs.
- **Communication:** documentation.

The process has the inputs *Brief*, *Training* and *Experience*, and the output *Solution*. Feedback arrows run from *Analysis*, *Synthesis* and *Development* back to *Data collection*. The stages form three phases. The **analytical** phase (observation, measurement, inductive reasoning) covers programming and data collection. The **creative** phase (evaluation, judgement, deductive reasoning, decision) covers analysis, synthesis and development. The **executive** phase (description, translation, transmission) covers communication.

**Table 9.3 – PawCare mapped to Archer's model**

| Archer stage | PawCare activity and evidence | Match |
|---|---|---|
| Programming | The six problems as the issues; three screens required by the brief; the decision to use local sample data with no backend | Yes |
| Data collection | The case description was the only source. Its facts were classified and stored as sample data: 40 volunteers, 30 cats, 19 shifts, 2 clinics (`mockData.js`). No interviews, surveys or observation took place. | **Partly – the largest gap**: data was classified and stored, but not collected from real users |
| Analysis | Sub-problems: function decomposition into 4 sub-functions and 16 functions (Section 4.2). Performance specifications: EARS requirements (Section 5). Supported by personas and Kano. | In content, yes; written after the prototype |
| Synthesis | Design proposals: concepts A–D and the UI decisions D1–D12 (Sections 6, 7.6) | Partly: the decisions were embodied in the prototype first and documented later |
| Development | The Expo prototype, tested by 21 unit tests and 14 end-to-end tests (Section 8) | Yes: the strongest stage |
| Communication | This report and PDF, the README, the testing checklist and the public GitHub repository | Yes |

Archer's analytical phase relies on **observation and measurement**. In PawCare there was no observation of users, and measurement happened only later, inside development: contrast ratios and touch-target heights measured by E14. Archer's feedback arrow from *Development* back to *Data collection* is visible once. In the QA pass, a consistency review found that a cat's 07:30 medication contradicted a morning shift labelled "No medication is given on this shift" (E-8). The fix changed the stored sample data, and test T21 was added to guard it.

### 9.2.4 Lionel March's model (prescriptive)

Lecture 2 presents March's model as a model that "addresses the issue that rarely all design processes are linear" (Nivamo, 2026; March, 1976). It is a cycle of three steps:

- **Production:** *Data* and *Models* are used to *Describe* a *Design*.
- **Deduction:** "analyze, predict". The *Design* and design *Theories* are used to *Predict* its *Performance*.
- **Induction:** "evaluate, refine". *Design characteristics* are evaluated against *Suppositions*, and the result feeds a new cycle.

**Table 9.4 – PawCare mapped to March's model**

| March stage | PawCare activity and evidence | Match |
|---|---|---|
| Production | The first Expo prototype, described early and directly from the case data and the persona models | Yes |
| Deduction | Requirements, decision tables and test expectations predict performance. Table 7.1 predicts that the new volunteer is refused on a medication shift (R3). T20 predicts that exactly five shifts remain for her under the filter. E14 predicts that no control is smaller than 44 px. | Yes |
| Induction | Results were compared with the predictions and the design was refined. E14 failed on its first run and revealed a 20 px tappable switch, which was fixed (E-10). The mutation check showed that E12, E13 and T19 fail when the feature is broken. The consistency review found E-8. | Yes, but only against my own suppositions |

March's model fits the actual PawCare process most closely: a proposal (the prototype) came first, and the analyses and tests examined it. The limitation is in **induction**. The predictions were checked against the developer's own requirements (verification), not against the needs and values of real volunteers (validation).

### 9.2.5 Simple design process and VDI-Guidelines model

The **Simple design process** has four stages: *Exploration* ("What are we trying to design?"), *Generation* ("How do we do it?"), *Evaluation* ("How did it go?") and *Communication*. It has a feedback loop from Evaluation back to Generation (Nivamo, 2026). Of all the models, this one describes PawCare most simply and most accurately: exploration of the case brief, generation of the prototype, a repeated loop between generation and evaluation (Section 9.2.6), and communication in this report.

The **VDI-Guidelines model** asks the designer to analyse and understand the problem, break it into sub-problems, find sub-solutions and combine them into an overall solution. Its diagram runs *Overall problem → Sub-problems → Individual problems → Individual solutions → Sub-solutions → Overall solution* (Nivamo, 2026). The PawCare function decomposition follows the same structure: the main function, 4 sub-functions and 16 individual functions (Figure 4.2), each implemented by a specific function or component (Section 4.2 table) and combined in the three screens. Like the other analyses, this decomposition was documented after the prototype.

Lecture 2 also introduced the **problem space** and the **solution space**. In PawCare the problems P1–P6 and the personas describe the problem space, SCAMPER and the morphological chart describe the solution space, and the Kano analysis connects the two by ranking solutions by their value to each persona.

### 9.2.6 Iteration, evaluation and refinement

The iterations listed below are the only ones that took place.

1. **After the first test run and screenshot review (during development).** The sample clinic addresses were replaced because they matched real streets. Small buttons and filter chips were raised from 40 px to 44 px. The large-text setting became a full 48 px row instead of a small switch (E-2).
2. **During report production.** The system boundary and function decomposition diagrams were redrawn because they were unreadable in the PDF (Figures 4.2 and 4.3).
3. **In the QA pass (commit `018ecb4`).** New tests for FR-13 and FR-20 were added, and a mutation check was run. Three problems were fixed: the medication contradiction (E-8), the UNDO button at 42 px (E-9) and the tappable 20 px switch (E-10). FR-13 was reworded to name the maps and `tel:` URLs it hands over, and Table 7.3 was added.

**Undo (FR-17)** was part of the first prototype. Its need came from design reasoning about the student persona's cancel flow (Section 8.5). It was not the result of an evaluation.

All three iterations were driven by **verification**: tests, screenshot reviews and a consistency review. They correspond to the Generation–Evaluation loop of the Simple design process and to March's induction step. None was triggered by user feedback, and none led back to a new concept.

### 9.2.7 Summary of the comparison

| Lecture 2 model | Where PawCare matches | Where PawCare differs |
|---|---|---|
| Simple design process | Exploration, a repeated Generation–Evaluation loop, Communication | Evaluation was verification only |
| French (descriptive) | Embodiment of schemes, Detailing, Working drawings; the report traces each part from Need to Detailing | Conceptual stages written up after the prototype; concept fixed by the brief; feedback never reached Analysis of problem |
| Archer (prescriptive) | Programming, Development, Communication | Data collection limited to the case brief; Analysis and Synthesis documented after Development |
| VDI-Guidelines (prescriptive) | Function decomposition from overall problem to individual solutions | Documented after the prototype |
| March (prescriptive) | A prototype-first cycle of Production, Deduction (requirements, tests) and Induction (failed tests leading to fixes) | Induction based on verification only, not on validation with users |

## 9.3 Limitations

- **No real-user testing was performed.** Personas, Kano answers and persona walkthroughs are assumptions made by the author.
- **No physical-phone testing was performed.** Only the web build was exercised; the Android and iOS bundles compile, but runtime behaviour, performance on an older phone and screen-reader output were not observed.
- The prototype has no backend, login or persistence, so data resets when the app reloads and is not shared between devices.
- The concept scores and Kano classifications were made by one person.
- The Lecture 2 models were applied retrospectively, while writing the report. No weekly design log was kept during development.
- The sample data covers one demonstration week with a fixed "today".

## 9.4 Future improvements

1. A Kano questionnaire and a usability test with real shelter volunteers, including an older volunteer on their own phone, followed by a second design iteration.
2. A shared backend (for example a hosted database) with login and roles: coordinator, volunteer, driver.
3. A swap and "offer my place" flow, and push notifications for urgent gaps and reminders.
4. A coordinator workflow to assign, invite and contact suitable volunteers directly from an empty shift.
5. Medication logging (who gave what, when) linked to the cat profile.
6. A weekly design log that applies one Lecture 2 model to the week's work, as the lecture recommends, so that later reflections rest on notes made at the time.

## 9.5 Personal reflection

This project changed how I think about product design in six ways.

**Behaviour is design, not only screens.** At the start I thought of PawCare as three screens. The case problems are not screen problems, though: double bookings, untrained medication and empty shifts are rules about who may do what, and when. Designing the join rules and the decision table (Table 7.1) showed me that one of the most important design decisions in the app is invisible: the order of five checks. Checking medication before the general skills changes what the new volunteer reads. Instead of a generic "Training needed", she sees "You are not trained for medication yet – ask the coordinator about training", which tells her what to do next. I now treat a product's behaviour as part of its design.

**Personas work as constraints.** The retired persona turned large text from an optional setting into a Must-be feature, so it switches on automatically. The new-volunteer persona changed how refusals work: a disabled button with a reason, instead of hiding the shift (D4). In both cases the persona decided between two reasonable designs. That is the value I had not seen in personas before.

**A requirement is only useful if it can fail.** "Show urgent shifts" could not be tested until "urgent" was defined as empty and within two days (FR-10). FR-13 was only partly verified until it named the exact maps and `tel:` URLs. Then T18, T19 and E13 could check it. The mutation check taught me that a passing test means little until I have seen it fail: E12, E13 and T19 all failed when the feature was deliberately broken.

**Checks find design problems, not only bugs.** Several flaws were found by tests and reviews rather than by thinking about the design: a small large-text switch in the first screenshots, an UNDO button about 2 px below the target size, and a 20 px tappable switch that E14 caught on its first run. The most serious one was in the sample data. A cat needed medicine at 07:30 while the morning shift said "No medication is given on this shift". That contradiction would have confused exactly the new volunteer the app is meant to protect. I learned that example data is part of the design and has to be checked like code.

**The process model should guide the work, not only describe it.** Comparing PawCare with the Lecture 2 models showed that my real process was prototype-first: closest to March's production–deduction–induction cycle and to the Generation–Evaluation loop of the Simple design process. Ideation, Kano and the EARS requirements were written up after the prototype (Table 9.1). The analyses still had value: they exposed gaps and made every decision traceable. But next time I would use the models forward, to decide what to do next, rather than backwards to describe what I did. Lecture 2 suggests writing a weekly chapter that applies one model; I did not keep such a log, and this reflection would rest on better evidence if I had.

**Verification is not validation.** All 21 unit tests and 14 end-to-end tests pass, but they only prove that the app does what I decided it should do. No volunteer has used PawCare, and it has not run on a physical phone. The Kano categories are my estimates. In Archer's terms, *Data collection* was my weakest stage; in March's terms, *Induction* evaluated the design only against my own suppositions. The most important next step is therefore not another feature, but a Kano questionnaire and a usability test with real shelter volunteers.

# References

Archer, L. B. (1965). *Systematic method for designers*. Council of Industrial Design.

Cross, N. (2021). *Engineering design methods: Strategies for product design* (5th ed.). John Wiley & Sons.

Eberle, B. (1971). *SCAMPER: Games for imagination development*. D.O.K. Publishers.

Expo. (2026). *Expo documentation*. https://docs.expo.dev/

French, M. J. (1985). *Conceptual design for engineers* (2nd ed.). Design Council.

ISO/IEC/IEEE. (2018). *ISO/IEC/IEEE 29148:2018 Systems and software engineering — Life cycle processes — Requirements engineering*. International Organization for Standardization.

Kano, N., Seraku, N., Takahashi, F., & Tsuji, S. (1984). Attractive quality and must-be quality. *Journal of the Japanese Society for Quality Control, 14*(2), 39–48.

March, L. (Ed.). (1976). *The architecture of form*. Cambridge University Press.

Mavin, A., Wilkinson, P., Harwood, A., & Novak, M. (2009). Easy Approach to Requirements Syntax (EARS). In *Proceedings of the 17th IEEE International Requirements Engineering Conference* (pp. 317–322). IEEE.

Nivamo, J. (2026). *Product design and development: Lecture 2 – Different design processes* [Lecture slides]. Savonia University of Applied Sciences.

Pahl, G., Beitz, W., Feldhusen, J., & Grote, K.-H. (2007). *Engineering design: A systematic approach* (3rd ed.). Springer.

Ulrich, K. T., Eppinger, S. D., & Yang, M. C. (2020). *Product design and development* (7th ed.). McGraw-Hill Education.

W3C. (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*. World Wide Web Consortium. https://www.w3.org/TR/WCAG21/

Wharton, C., Rieman, J., Lewis, C., & Polson, P. (1994). The cognitive walkthrough method: A practitioner's guide. In J. Nielsen & R. L. Mack (Eds.), *Usability inspection methods* (pp. 105–140). John Wiley & Sons.

Zwicky, F. (1969). *Discovery, invention, research through the morphological approach*. Macmillan.

# Appendix A – Repository and how to run

- Source code: `App.js`, `src/` (screens, components, data, logic)
- Tests: `tests/shiftLogic.test.js` (`npm test`), `scripts/e2e-web.mjs`
- Documentation: `documentation/` (Mermaid sources, decision tables, testing checklist, screenshots)

```bash
npm install
npx expo start        # scan the QR code with Expo Go, or press "w" for web
npm test              # 21 unit tests
```
