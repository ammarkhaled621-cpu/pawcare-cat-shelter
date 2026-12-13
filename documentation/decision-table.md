# PawCare – Decision Tables

These tables describe the rules the PawCare prototype actually implements.
> **Note:** the submitted report (Section 7, Table 7.2) has the final UI decision table, numbered D1–D15, with the rejected alternative for each decision. The D-numbers below are from the working version. Requirement IDs follow the report (FR-21 to FR-23 were split off from FR-13, FR-19 and FR-16 in the final audit).

The "Join shift" rules are in [`src/logic/shiftLogic.js`](../src/logic/shiftLogic.js) (`canJoin`). The checks run in the order the rules are listed below, so the first rule that matches decides the result.

## Table 1 – Can a volunteer join a shift?

`Y` = condition is true, `N` = false, `–` = not evaluated (an earlier rule already matched).

| Conditions / Actions | R1 | R2 | R3 | R4 | R5 | R6 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| C1 Volunteer already assigned to this shift | Y | N | N | N | N | N |
| C2 Shift has no places left | – | Y | N | N | N | N |
| C3 Shift involves medication **and** volunteer has no medication training | – | – | Y | N | N | N |
| C4 Volunteer lacks another required skill (driving, adoption, fostering, …) | – | – | – | Y | N | N |
| C5 Volunteer has another shift that overlaps in time on the same day | – | – | – | – | Y | N |
| **A1** Show "✓ You are on this shift" and **Cancel my place** | X | | | | | |
| **A2** Show disabled **Shift full** button | | X | | | | |
| **A3** Disable join, explain "not trained for medication yet – ask the coordinator" | | | X | | | |
| **A4** Disable join, list missing training ("Training needed: Driving") | | | | X | | |
| **A5** Disable join, name the overlapping shift | | | | | X | |
| **A6** Enable **Join shift**. On tap: add the volunteer, reduce places by 1, show confirmation | | | | | | X |
| Result code returned by `canJoin` | DUPLICATE | FULL | MEDICATION | SKILL | OVERLAP | OK |
| Requirement | FR-05 | FR-09 | FR-07 | FR-08 | FR-06 | FR-03 |
| Verified by | T04, E03 | T05 | T06, E06 | T09 | T10 | T03, E02 (filter on the same rule: T20, E12) |

## Table 2 – Coverage indicator (both dashboards)

| Condition | Badge text | Colour | Extra |
|---|---|---|---|
| 0 volunteers assigned | EMPTY | red `#B91C1C` | adds **URGENT** if the shift is today or within the next 2 days (FR-10) |
| 1 … capacity − 1 assigned | NEEDS PEOPLE | amber `#D97706` | – |
| assigned = capacity | FULL | green `#166534` | join button disabled (FR-09) |

The status is always shown as text as well as colour (NFR-02).

## Table 2b – Medication box on a cat profile (Shift Details)

| Shift involves medication? | Volunteer medication-trained? | Message shown | Verified by |
|---|---|---|---|
| No | – | "Not given on this shift. Only medication-trained volunteers give it on the medication shifts." (blue) | E03 |
| Yes | Yes | "You are trained to give this medication. Record it in the medication log." (amber) | E14 |
| Yes | No | "Only medication-trained volunteers may give this. Do not give it yourself." (red) | E06 |

In the sample data only the Mon/Wed/Fri/Sun evening shifts involve medication, and both cats with medication are scheduled on those shifts (checked by T21).

## Table 3 – Cancellation status (coordinator dashboard)

| Condition | Status shown |
|---|---|
| The cancelled shift still has open places | NEEDS REPLACEMENT (red) |
| The cancelled shift is full again | REPLACED (green) |

## Table 4 – UI decisions mapped to personas and requirements

| # | UI decision | Persona(s) served | Case problem | Requirement(s) |
|---|---|---|---|---|
| D1 | **Join** / **Cancel** buttons directly on every shift card (one tap, no extra form) | Student, all volunteers | P2 (swaps hard to follow), P3 | FR-03, FR-04, NFR-08 |
| D2 | Capacity bar plus the text "2 of 3 places filled · 1 left" | All | P3 (double bookings / empty shifts) | FR-01, NFR-02 |
| D3 | Red "nobody yet" banner at the top of both dashboards | Coordinator, all volunteers | P1 (empty shifts found too late) | FR-10 |
| D4 | Disabled button with a plain-language reason, instead of hiding the shift | New volunteer | P4 (untrained sign-ups) | FR-07, FR-08 |
| D5 | ✓/✗ list of the skills the shift needs, plus a "Training restrictions" box | New volunteer | P4 | FR-07, FR-08 |
| D6 | Cat cards with red **Warning** boxes and a medication box saying "Do not give it yourself" | New, retired volunteers | P5 (cat info on paper) | FR-11 |
| D7 | Vet trip card with address, phone, appointment, "Bring" list, **Open in maps** and **Call clinic** | Driver | P6 (missing clinic info) | FR-12, FR-13, FR-21 |
| D8 | Large-text mode (×1.3), switched on automatically for a profile that prefers it; the whole row is the touch target | Retired volunteer | – (accessibility) | FR-19, FR-22, NFR-01 |
| D9 | Only two bottom tabs ("My shifts", "Coordinator") and one "Back to shifts" button | Retired volunteer | – (simple navigation) | NFR-08 |
| D10 | Stat tiles, an urgent box, a cancellation list with status, and coverage grouped by day | Coordinator | P1, P2, P3 | FR-14 to FR-16, FR-18, FR-23 |
| D11 | **UNDO** in the confirmation message for 8 s after cancelling | Student (changes plans often) | P2 | FR-17 |
| D12 | "Only shifts I can join" filter chip | Student, new volunteer | P4 | FR-20 |
| D13 | Undo (D11) and the "Only shifts I can join" chip (D12) are behind feature flags in `src/config/featureFlags.js`, both on by default | – | – (optional Kano Attractive features K11, K12) | FR-17, FR-20 |
