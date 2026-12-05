# Clinical Validation Checklist

**Status: NOT CLINICALLY VALIDATED.** This checklist is for qualified hospital clinicians and governance teams. Software checks cannot establish clinical correctness.

- [ ] Confirm patient identity policy and duplicate-record handling.
- [ ] Approve hospital/department/ward/room/bed configuration and bed-state transitions.
- [ ] Validate admission, transfer, and discharge workflows against local policy.
- [ ] Validate allergy capture, verification, visibility, and discrepancy escalation.
- [ ] Have authorized prescribers/pharmacists validate medication-order source, administration recording, omitted/refused/held doses, late doses, and allergy checking. The application must not invent doses or prescribe.
- [ ] Validate vital-sign units, plausible ranges, abnormal-value escalation, and device/source provenance.
- [ ] Validate nursing assessment, care plans, notes, finalization, addenda, and correction audit trails.
- [ ] Validate SBAR content, recipients, acknowledgement, and handover accountability.
- [ ] Validate shift roster, task assignment/transfer, and responsibility acceptance.
- [ ] Validate discharge assessment, clinician approval, medication reconciliation, education, follow-up, referral, pending results, and finalization.
- [ ] Validate role-based access and minimum-necessary access for every clinical role.
- [ ] Validate downtime, emergency access, late entry, correction, retention, and record amendment policies.
- [ ] Validate reports and exports for accuracy, completeness, and patient privacy.
- [ ] Complete usability testing with representative nurses and clinicians.
- [ ] Obtain written sign-off from nursing leadership, medical leadership, pharmacy, privacy/security, and hospital governance.

Use only synthetic patients in development. All clinical rules, escalation thresholds, and medication-related decisions must be defined and approved by qualified clinicians under local policy.
