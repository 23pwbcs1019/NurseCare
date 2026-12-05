# NurseCare Pro 1.8.0: feature guide for presentation

**The problem:** a short-staffed ward cannot watch every bed all the time, and warnings get lost between family, nurse and doctor.
**The answer:** every warning, from vital signs or from the family, is scored, shown, and waits for a named person to answer it.

| # | Feature | Where | What it is for | How it works |
|---|---|---|---|---|
| 1 | Ward Safety Board | Menu: Ward Safety Board | See who needs attention first | Ranks patients by unanswered alerts, then risk; flags overdue observations, tasks and medicines; refreshes every 15 seconds |
| 2 | NEWS2 early warning score | Safety Board bed cards; values entered in Vital Signs | Spot deterioration early | Scores breathing rate, oxygen, blood pressure, pulse, temperature, consciousness and oxygen use for ages 16+. Missing values are shown as incomplete, never as safe |
| 3 | Family concern QR | Safety Board: Family QR on a bed card | Families notice changes first | Print the code for the bed. The family scans it, picks Urdu, Pashto or English, taps what they see, and sees when a nurse responds. No login or app |
| 4 | Closed-loop alerts and escalation | Safety Board: Alerts needing an answer | No warning is silently ignored | "I am responding" names the nurse; "Close with outcome" records what was done. Unanswered: charge nurse after 5 minutes, doctor on call after 10 |
| 5 | Alerts on every screen | Red number in the menu, pop-up notice | Nurses working elsewhere still notice | Checks every 15 seconds and plays a short tone for a new or escalated alert (browsers allow sound only after you have clicked on the page) |
| 6 | One-click SBAR draft | Safety Board: Prepare handover | Faster, more complete handover | Fills Situation, Background, Assessment and Recommendation from recorded data and lists what is missing. The nurse checks and sends it |
| 7 | Fair workload suggestion | Safety Board: workload panel (administrator or charge nurse) | Share sick patients fairly | Weighs each patient by risk and open work, then suggests who takes whom |
| 8 | Response figures | Top of the Safety Board | Show whether warnings are answered | Alerts answered and median response time over 7 days |
| 9 | Ward choice at sign-up | Sign-in page: Sign up with the secret key | A nurse starts on the right ward | Wards are grouped by department and must be chosen. Older accounts without a ward get a "Choose your ward" box once |
| 10 | Hospital and ward setup | Menu: Hospital & Ward Setup (administrator) | Match your real hospital | Starter hospital, 4 departments, 8 wards and 48 beds are created only when none exist. Rename the hospital with Edit; add more |
| 11 | New design | Whole app | Clear, memorable, comfortable to use | Original logo, animated 3D heart and heartbeat line on sign-in, depth and motion in cards, pulsing high-risk beds, phone layout. Motion switches off for users who ask their device to reduce it |
| 12 | Safe dialogs | Handover, medicines, tasks, notes, alerts | Fewer typing mistakes | Choose from lists instead of typing internal IDs; medicine recording needs both safety checks and a reason if not given |
| 13 | Reports | Menu: Reports | A summary to show or file | Figures with bars; Print / Save as PDF; CSV export |
| 14 | About page | Menu: About; link on the sign-in page | Show who built the project | Profile, qualification, clinical training, skills, languages and contact links. It is public: anyone with the site address can read it |
| 15 | Phone and laptop layout | Whole app | Use at the bedside or the desk | On phones: bottom bar, slide-out menu and tables as cards. On laptops: full side menu that scrolls on short screens |

Also in the project: patients and admissions, allergies, medication record, vital signs, tasks, care plans, nursing notes with addenda, shifts, discharge, notifications, audit log, two-step sign-in and encrypted sensitive fields.

## Five-minute demonstration
See `SAFETY-NET.md`. Load fictional patients with `node scripts/demo-ward.mjs --yes` on a demonstration database shortly before presenting.

## Say these limits honestly
- Not clinically validated and not a medical device. Use fictional data only.
- Escalation appears on screen with a tone. It does not ring phones, send SMS or work offline.
- The allergy check at medicine time only matches names; it is not a drug interaction check.
- Urdu and Pashto wording should be checked by native speakers, and the workflow by a nursing instructor.
- NEWS2 is (c) Royal College of Physicians 2017. Workload weighting and the 30-minute high-risk interval are this project's own choices.
- Email-based features need an email server to be configured.
