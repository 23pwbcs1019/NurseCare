# Ward safety net

Pitch: short-staffed wards cannot watch every bed. The family at the bedside becomes an extra pair of eyes, and every warning waits for a named answer.

## What it adds
- **Ward Safety Board**: patients ranked by unanswered alerts, then NEWS2 risk; overdue observations, tasks and medications flagged.
- **NEWS2** early warning score for adults 16+ (c) Royal College of Physicians 2017. Incomplete sets are never shown as safe. SpO2 scale 2 needs a recorded clinician direction.
- **Family concern QR code** per patient: Urdu, Pashto and English; no login; shows only ward, room and bed.
- **Escalation**: bedside nurse, then charge nurse (5 min), then doctor on call (10 min). Change with `ESCALATE_CHARGE_MINUTES` and `ESCALATE_DOCTOR_MINUTES`.
- **Auto-drafted SBAR** from recorded data, with a list of gaps. A nurse must check it before sending.
- **Fair workload suggestion** and **response-time figures** for the last 7 days.

## Demonstration data
Use a separate demonstration database, never one holding real records:

    node scripts/demo-ward.mjs --yes

Observations age, so load it shortly before presenting (or use a fresh database each time).

## Five-minute demo
1. Open the Ward Safety Board: the sickest patient is on top, with a rising trend.
2. On "Demo Patient Khan" (score 0) press Family QR. A judge scans it and reports breathing difficulty.
3. The alert appears within 15 seconds. Press "I am responding": the family phone shows it was seen.
4. Record abnormal vital signs for the same patient: the score turns red.
5. Press Prepare handover, check the draft and send it.
6. Finish with response figures, limits and next steps.

## Limits to state honestly
- Not clinically validated; not a medical device. Fictional data only.
- Escalation is shown on screen, with a notice and tone while the app is open. It does not ring phones, send SMS or work offline.
- Escalation levels are calculated from time waited; the "doctor on call" step needs someone watching the board.
- The Urdu and Pashto wording needs checking by native speakers, and the workflow by a nursing instructor.
- The workload weighting and 30-minute interval for high-risk patients are design choices of this project, not part of NEWS2.
