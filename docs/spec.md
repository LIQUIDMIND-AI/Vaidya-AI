
# LiquidMind for Healthcare: Pain points and AI solutions
Dec 26, 2026 · @Liquidmind AI
ℹ️	Update, 29 Dec 2026. The CEO asked for a gamified, cohort-based prototype on one shared knowledge source, hosted on Vercel. This tab is the strategy behind it. The build spec is in BRD (why), FRD (what) and Build plan (how, for Claude Code).

## Executive summary
LiquidMind should enter healthcare through the hospital’s paperwork, not through clinical diagnosis. Indian hospitals lose most of their time and money in document-heavy workflows: insurance pre-authorisations, claim deductions, discharge summaries, NABH compliance and procurement. These are the same kinds of problems TradeGuard, TariffIQ, Patram and Dwarpal already solve for trade.
The CEO’s reading (six chapters on healthcare AI adoption) points to the same entry. Hospitals that start with low-risk, high-frequency AI see returns in 3–6 months, and that return pays for the riskier clinical AI later. About 70% of hospitals have had at least one AI pilot fail, mostly because of poor data, no governance and tools that did not fit the workflow.
This document covers 12 pain points across 11 hospital personas. For each one it sets out how the work is done today, the AI workflow that fixes it, how much of it LiquidMind can reuse, and the metrics a pilot should prove.
Top three to pitch first (closest to what we have built, lowest clinical risk, fastest return):
- Cashless pre-auth and claim file checking (pain point 1): TradeGuard’s “check documents before filing” logic, applied to TPA and insurer submissions.
- Medical coding and package mapping (pain point 2): TariffIQ’s classification engine retrained on ICD-10, procedure codes and PM-JAY/insurer package lists.
- NABH and SOP assistant with clause citations (pain point 8): Patram used almost as it is, on the hospital’s own policies and NABH standards.
The pitch line: we automate the hospital’s paperwork with audit trails built in, so doctors and nurses get their time back and the hospital gets paid faster.
⚠️	Web search was not available while writing this. Market figures from memory are marked “approx.”, and figures from the CEO’s chapters are mostly NHS/US data. Check every number before it goes into external collateral.

## What the CEO’s reading says
The six chapters agree on one thing: healthcare AI rarely fails because the model is weak. It fails because the data is poor, nobody governs the tool, or the tool does not fit the clinician’s day. Each lesson below shapes what we should offer.

| Chapter | Key lesson | What it means for our offer |
| 1. The Healthcare AI Imperative | Start with low-risk, high-frequency tools (scribes, scheduling, inbox, summaries). These pay back in 3–6 months and fund riskier AI later. Physician AI use went from 38% to 66% in one year (US). | Lead with admin and document workflows. Do not lead with diagnosis or prediction. |
| 2. Understanding AI Maturity | Most hospitals sit at Level 1–2 of 5. Owning a tool is not the same as being ready for it. Governance and data come before technology. | Sell a readiness assessment plus a first quick-win pilot, not a platform. Meet hospitals where they are. |
| 3. Trust Infrastructure | Every AI output needs data provenance, model version, a tamper-proof audit trail and consent traceability. Use the cheapest mechanism that works (signed or hash-chained logs before blockchain). | Build audit trails and consent checks into every product. India’s DPDP Act 2023 is the local driver. |
| 4. Learning from Failure | Failures span four areas: technology, strategy, governance and culture. IBM Watson ($3B) failed on single-site training data and overpromising. Watch for alert fatigue and “shadow AI” (staff using ChatGPT). | Validate locally, under-promise, add exit clauses, and give staff an approved assistant so they stop using consumer tools. |
| 5. Data Readiness | 71% of hospital AI leaders call data their biggest barrier. Incomplete records, mixed coding and siloed systems quietly bias any model. | Our document AI (Patram) turns scanned PDFs, handwritten notes and insurance forms into structured data. That is a data-readiness product in itself. |
| 6. Technical Challenges | Models drift as patients and practices change. Clinicians need explanations, not bare scores. Alerts must fit the workflow or they get ignored. | Every output shows its source (Patram’s clause citation). Monitor accuracy and acceptance rates from day one. |

The biggest takeaway: the book’s “quick-win” quadrant (documentation, scheduling, summarisation, compliance) is exactly where LiquidMind’s skills sit. We do not need to become a clinical AI company to be useful to hospitals.

## What LiquidMind already brings
Four of our engines carry over to hospitals with retraining, not rebuilding. The core skill is the same: read messy documents, check them against rules, and leave an audit trail.

| Our product | What it does in trade | Healthcare version | Reuse level |
| TradeGuard | Cross-checks shipping documents before filing; catches errors that cause rejections | Checks pre-auth and claim files against insurer/TPA rules and the patient’s case sheet before submission | High: same logic, new rule packs |
| TariffIQ | Classifies goods into HSN codes with an audit trail; covers duties and benefit schemes | Classifies diagnoses and procedures into ICD-10, procedure and package codes (PM-JAY, insurer tariffs) | Medium: engine reused, new code sets and training data |
| Patram | Multimodal document AI; plain-language Q&A over long regulations, with the exact clause cited | NABH standards, hospital SOPs, drug formularies, insurer policy wordings; reads scanned reports, prescriptions and ID cards | High: works on new documents almost as is |
| Dwarpal | Sanctions screening of counterparties | Vendor and distributor due diligence for drug and device procurement | Medium: new watch lists (e.g. CDSCO alerts, debarred suppliers) |
| TariffIQ + TradeGuard (trade) | Import paperwork, HSN, duty | Hospitals and device distributors that import equipment and consumables | High: same product, new customer segment |
| WhatsApp + email outreach engine | Drip campaigns for our own sales | Patient reminders, follow-ups and appointment booking | Medium: messaging rails exist, healthcare flows are new |

What we would have to build new: ambient voice scribing in Indian languages, nursing workflows, HIS/EMR integration (and FHIR/ABDM connectors), and clinical safety review processes. These are flagged as “new build” against each pain point below.
Our existing SSO, multi-tenant setup and on-premise deployment experience (Bharat Forge) also matters: many hospitals will not send patient data to a public cloud, so on-premise or private-cloud deployment is a selling point.

## Hospital personas and their day
Eleven roles cover most of a mid-size Indian multi-specialty hospital (100–500 beds) and the clinics around it. The last column links each role to the pain points below.

| Persona | What their day looks like | Biggest frustration | Pain points |
| Consultant doctor | 40–80 OPD patients a day, ward rounds, procedures | Typing notes and filling forms instead of seeing patients | 3, 4, 10 |
| Resident / junior doctor | Admissions, case sheets, discharge summaries, night duty | Discharge summaries and insurance paperwork late into the night | 1, 3, 4 |
| Staff nurse | Vitals, medicines, charting, shift handover for 6–15 patients | Duplicate charting on paper and in the HIS; rushed handovers | 5, 10 |
| Receptionist / front office | Phone calls, walk-ins, appointments, registration | Phones ringing nonstop; queues; patients asking the same questions | 6, 7 |
| TPA / insurance desk executive | Pre-auths, insurer queries, discharge approvals | Insurer queries and slow approvals that hold up discharge | 1, 2 |
| Billing and medical coder | Final bills, ICD and package coding, claim files | Claim deductions and rejections over coding and missing papers | 1, 2 |
| Pharmacist / compounder | Reading prescriptions, dispensing, stock, expiry | Illegible prescriptions, look-alike drugs, stock-outs | 9, 10 |
| Lab / radiology technician | Sample processing, reports, critical-value calls | Chasing doctors to report critical results; report delays | 11 |
| Quality / NABH coordinator | Audits, SOPs, incident reports, accreditation prep | Finding the right SOP clause; audit evidence spread everywhere | 8 |
| Procurement / biomedical / admin | Drugs, consumables, imported devices, vendors, bed management | Import paperwork, vendor risk, bed shortages, ER crowding | 9, 12 |
| Clinic owner / small practice | Does everything with 2–5 staff | No time for follow-ups, reminders or paperwork | 3, 6 |


## Pain points 1–6: money, documents and front office
Each pain point lists who feels it, how it is done today, the AI workflow, how it fits LiquidMind, its risk level (from the book’s Risk-Impact framework) and what a pilot should measure. Metric targets are starting hypotheses to prove in a pilot, not claims to make to customers.

### 1. Cashless pre-authorisation and discharge approval delays
- Who: TPA desk, residents, billing, and the patient waiting to go home.
- Today: Staff fill insurer or TPA forms by hand, attach case sheets, investigation reports and estimates, and send them by portal or email. The insurer comes back with queries (missing report, mismatched diagnosis, wrong estimate). Each round adds hours. Final discharge approval often takes several hours after the doctor clears the patient.
- AI solution: An agent builds the pre-auth file from the HIS and scanned reports, then checks it against that insurer’s rules before sending. It flags gaps (“no HbA1c report for diabetes claim”, “diagnosis on form does not match case sheet”), drafts the reply to insurer queries, and tracks every claim’s status on one board.
- LiquidMind fit: TradeGuard, almost directly. “Check documents before filing to cut rejections” is the same job. Patram reads the scanned attachments.
- Risk: Low. Administrative; a human submits.
- Success metrics: pre-auth turnaround time; insurer queries per claim; discharge approval time (decision to exit); first-pass approval rate; TPA desk hours per claim.

### 2. Claim rejections, deductions and coding errors
- Who: Billing team, medical coders, hospital CFO.
- Today: Coders read discharge summaries and bills, then pick ICD-10 codes and map procedures to PM-JAY or insurer packages by hand. Wrong codes, unbundled items and missing documents lead to deductions or rejections that surface weeks later. Much of the leakage is never appealed.
- AI solution: A coding assistant suggests ICD-10, procedure and package codes from the clinical notes, with the reason for each code and a confidence score. A pre-submission check catches unbundling and non-payable items. A denials agent groups rejections by cause and drafts appeals with the supporting evidence.
- LiquidMind fit: TariffIQ’s classification engine and audit-trail approach, retrained on medical code sets. TradeGuard for the pre-submission check.
- Risk: Low to medium. Coder approves every code.
- Success metrics: coding accuracy against coder audit; claim deduction amount as % of billed; rejection rate; days in accounts receivable; recovered amount from appeals.

### 3. Doctors’ documentation burden (OPD and ward notes)
- Who: Consultants, residents, clinic doctors.
- Today: Doctors type or handwrite notes and prescriptions while talking to the patient, or catch up after hours. In busy OPDs this means short notes, poor eye contact and burnout. The book cites AI scribes cutting documentation time by 30–50% in NHS and US studies.
- AI solution: An ambient scribe listens to the consultation (with patient consent) in English, Hindi, Kannada or mixed speech, and drafts a structured note: complaints, findings, diagnosis, plan and prescription. The doctor reviews and signs it in under a minute; it goes into the HIS.
- LiquidMind fit: New build. Our LLM and structuring skills carry over, but Indian-language speech capture and HIS integration are new. Could partner with an existing speech provider.
- Risk: Low. The doctor reviews everything (the book’s canonical “quick win”).
- Success metrics: documentation minutes per patient; after-hours charting time; note completeness; doctor satisfaction; edits per note.

### 4. Slow discharge summaries
- Who: Residents, consultants, nurses, patients, bed managers.
- Today: A resident writes the discharge summary from a thick case file after the consultant says the patient can go. It is often the last thing done, so the bed stays blocked and the insurer waits for it.
- AI solution: An agent drafts the summary from the case sheet, lab results, medication chart and procedure notes as soon as discharge is likely. It lists sources for each line. The resident edits, the consultant signs. A patient-friendly version goes out in the patient’s language by WhatsApp.
- LiquidMind fit: Patram (reads long, mixed documents and cites sources). Needs HIS data access.
- Risk: Low. Clinician signs off.
- Success metrics: time from discharge decision to summary signed; resident hours per summary; summary completeness audit; same-day discharge rate.

### 5. Nursing charting and shift handover
- Who: Staff nurses, nursing superintendents.
- Today: Nurses write vitals, medicines and observations on paper, then often re-enter them in the HIS. Shift handovers are verbal and rushed, so details are lost.
- AI solution: Voice charting at the bedside (“BP 130/80, pulse 88, paracetamol given”), turned into structured entries. At shift end the agent drafts an SBAR handover for each patient and highlights anything overdue or abnormal.
- LiquidMind fit: New build. Reuses our structuring and summarisation; voice and nursing workflow are new.
- Risk: Low to medium. Entries are confirmed by the nurse.
- Success metrics: charting minutes per shift; handover duration; missed or late medication doses; nurse satisfaction.

### 6. Front desk overload: calls, appointments and no-shows
- Who: Receptionists, call centre, clinic owners, patients.
- Today: Phones ring all day with the same questions (doctor timings, report ready, directions, fees). Booking is by phone or walk-in. Many patients do not show up, and follow-ups are rarely chased.
- AI solution: A WhatsApp and voice agent answers routine questions, books and reschedules appointments, sends reminders and pre-visit instructions, and chases follow-ups. Anything clinical goes to a human straight away.
- LiquidMind fit: Medium. Our WhatsApp and email outreach engine provides the messaging rails; the booking flows and HIS calendar link are new.
- Risk: Low. No clinical advice is given.
- Success metrics: % of calls and messages handled without staff; call abandonment rate; no-show rate; patient waiting time at the desk; follow-up visit rate.

## Pain points 7–12: compliance, pharmacy, diagnostics and flow

### 7. Patient registration and document intake
- Who: Front office, admissions, TPA desk.
- Today: Staff type details from Aadhaar, insurance cards, referral letters and old reports into the HIS. Old reports arrive as photos or printouts and are rarely captured as data, so the patient’s history is incomplete (the book’s “data readiness” problem).
- AI solution: Patients or staff photograph documents; the agent extracts name, ABHA ID, policy number, past diagnoses, medicines and lab values into structured fields and attaches the originals. Duplicate patient records are flagged.
- LiquidMind fit: Patram’s multimodal document AI, directly. ABDM/ABHA linking is a new connector.
- Risk: Low.
- Success metrics: registration time per patient; data entry errors; % of past reports captured as structured data; duplicate record rate.

### 8. NABH compliance and finding the right SOP
- Who: Quality/NABH coordinator, nurses, department heads, new joiners.
- Today: SOPs, NABH standards, infection-control manuals and insurer policy wordings sit in folders and binders. Staff ask colleagues or guess. Audit prep means weeks of gathering evidence.
- AI solution: An assistant answers “what is our protocol for a needle-stick injury?” in plain language, citing the exact SOP or NABH clause. A compliance agent maps evidence (registers, incident reports, training logs) to each NABH standard and shows gaps before the audit. Also gives staff an approved tool, which reduces the “shadow AI” problem the book warns about.
- LiquidMind fit: Patram, almost as is. Regulatory Q&A with clause citation is its core feature.
- Risk: Low. Reference only.
- Success metrics: time to find an SOP answer; audit non-conformities; hours spent on audit prep; staff adoption; questions answered with a valid citation.

### 9. Procurement, imported devices and supply integrity
- Who: Procurement, biomedical engineering, pharmacy store, hospital CFO; also device distributors.
- Today: Hospitals and their distributors import equipment, implants and consumables. Wrong HSN codes, missed duty benefits and import licence paperwork cause delays and overpayment. Vendor checks are thin. Expiry and stock-outs are tracked in spreadsheets. The book also highlights counterfeit drugs and recall tracing as high-value areas.
- AI solution: TariffIQ classifies imported devices and calculates duty; TradeGuard checks import documents; Dwarpal screens vendors and distributors. A stock agent predicts consumption, flags near-expiry items and links batch numbers to patients for fast recall tracing.
- LiquidMind fit: Strongest direct fit. Trade products work as they are; only the vendor watch lists and stock forecasting are new.
- Risk: Low.
- Success metrics: customs clearance time; duty overpaid or benefits missed; stock-out days; expiry write-off value; time to trace a recalled batch to patients.

### 10. Medication safety and prescription checks
- Who: Pharmacist, compounder, nurses, doctors.
- Today: Pharmacists read handwritten or printed prescriptions, check doses and interactions from memory or reference books, and dispense. Look-alike/sound-alike drugs and illegible handwriting cause errors.
- AI solution: The agent reads the prescription (photo or e-prescription), matches brand to generic, and checks dose, interactions, allergies on file and duplicate therapy. It flags issues for the pharmacist to confirm with the doctor. Alerts are tuned with pharmacists so they stay few and useful.
- LiquidMind fit: Partial. Patram reads prescriptions; the drug-interaction knowledge base and clinical rules are new (license a drug database rather than build one).
- Risk: Medium. Clinical. Needs local validation, a pharmacist always confirms, and alert acceptance must be monitored (the book’s alert-fatigue warning).
- Success metrics: errors intercepted per 1,000 prescriptions; % of alerts accepted (keep above 60%); dispensing time; reported medication incidents.

### 11. Lab and radiology report turnaround and critical results
- Who: Lab and radiology technicians, pathologists, radiologists, ward doctors, patients.
- Today: Reports are typed or dictated, verified and printed or uploaded. Critical values (very high potassium, for example) need a phone call that may take several attempts. Patients ask repeatedly whether reports are ready and rarely understand them.
- AI solution: An agent tracks each sample against its turnaround target and escalates delays. Critical values trigger an automatic call or message chain to the right doctor until someone acknowledges. Radiologists get a draft report from their dictation. Patients receive the report with a plain-language summary in their language, clearly marked “discuss with your doctor”.
- LiquidMind fit: Medium. Messaging rails and summarisation reuse; lab system (LIS/RIS) integration is new. We should not build image-reading AI.
- Risk: Low for tracking and messaging; medium for patient summaries (needs clinical sign-off on wording).
- Success metrics: report turnaround time; time from critical value to doctor acknowledgement; “is my report ready” calls; radiologist reporting time.

### 12. Bed management, ER crowding and length of stay
- Who: Hospital administrator, bed manager, ER team, nursing superintendent.
- Today: Bed status is updated by phone and whiteboard. Discharges bunch up in the evening, ER patients wait for beds, and nobody sees tomorrow’s demand. The book’s NHS example cut unplanned bed shortages by up to 40% with demand forecasting on joined-up data.
- AI solution: A live bed board fed by HIS and discharge-summary status (pain point 4). A forecast of admissions and discharges for the next 24–48 hours. An agent that nudges teams on patients who are medically fit but waiting on paperwork, pharmacy or insurance.
- LiquidMind fit: Medium. Forecasting is new for us, but the biggest gains come from pain points 1 and 4 removing paperwork delays. Builds on data we would already have.
- Risk: Medium. Operational, not clinical, but needs good data first.
- Success metrics: ER wait time for a bed; average length of stay; bed occupancy; % of discharges before noon; forecast error.

## Prioritisation and phased roadmap
The order follows the book’s Risk-Impact framework: low-risk, high-frequency tools first, then clinician-time tools, and clinical support only once data and governance are proven. Phase 1 also uses the modules closest to what we have built, so it is the fastest to sell.
[IMAGE]
Each phase’s gate must be met before the next one starts. Phase 1 revenue and case studies fund the new builds in Phase 2, which is the book’s “low-risk tools fund high-risk ones” principle.

## Trust and governance built into every solution
The book’s strongest finding is that governance doubles the chance of a return within 12 months. We should ship governance as part of the product, so the hospital does not have to build it. Every LiquidMind healthcare module would include:
- Source citations on every output. Each code, summary line or answer links to the document and line it came from (Patram already does this). This answers the book’s explainability requirement.
- Human sign-off by default. Nothing goes to an insurer, a patient record or a patient without a named staff member approving it.
- Tamper-evident audit log. Every AI suggestion, edit and approval is logged with the model version and user, in a hash-chained log. The book says this cheaper option is enough when the trust boundary is one hospital; blockchain is not needed.
- Consent checks. Patient consent is recorded and checked before ambient scribing or data reuse, as India’s DPDP Act 2023 requires.
- Accuracy and adoption dashboard. Weekly accuracy against human review, alert acceptance rate and drift warnings, so problems show up before staff stop trusting the tool.
- Local validation before go-live. A 2–4 week shadow run on the hospital’s own data, with results shared, before anything goes live. This avoids the IBM Watson mistake of trusting results from another site.
- On-premise or private-cloud option for hospitals that will not send patient data out.
- Clear exit terms in contracts, including data export, which the book recommends for every AI contract.
What we should not do yet: diagnosis, image reading, risk scores that drive treatment, or anything that would be regulated as a medical device by CDSCO. Those sit in the book’s high-risk quadrants and need clinical validation we do not have.

## Success metrics scorecard
One headline metric per pain point, with a target range to test in a 60–90 day pilot. Targets are hypotheses based on what similar tools have reported, not proven LiquidMind results. Measure the baseline in the first two weeks before switching anything on.

| # | Pain point | Headline metric | Pilot target (hypothesis) | Who owns the number |
| 1 | Pre-auth and discharge approval | Insurer queries per claim | 30–50% fewer | TPA desk head |
| 2 | Claim deductions and coding | Deductions as % of billed amount | 20–40% lower | CFO / billing head |
| 3 | Doctor documentation | Documentation minutes per patient | 30–50% less (book’s scribe range) | Medical director |
| 4 | Discharge summaries | Discharge decision to summary signed | 50% faster | Medical director |
| 5 | Nursing charting and handover | Charting minutes per shift | 20–30% less | Nursing superintendent |
| 6 | Front desk and no-shows | Calls and chats handled without staff | 40–60% automated; no-shows down 20% | Front office manager |
| 7 | Registration and intake | Registration time per patient | 40–60% faster | Front office manager |
| 8 | NABH and SOP assistant | Time to find an SOP answer | From minutes to under 1 minute | Quality head |
| 9 | Procurement and imports | Customs clearance time; duty overpaid | Use our trade benchmarks | Procurement head |
| 10 | Medication safety | Alert acceptance rate | Above 60% (book’s floor) | Chief pharmacist |
| 11 | Lab and radiology | Critical value to doctor acknowledgement | Under 30 minutes | Lab director |
| 12 | Bed management | Discharges before noon | 10–20 points higher | Hospital administrator |

Across all modules, also track: staff adoption (weekly active users), % of AI outputs accepted without edits, and incidents linked to AI (target zero).

## Next steps and open questions
- ☐ Agree with Naveen on the first three modules (suggested: 1, 2 and 8).
- ☐ Build a demo for pain point 1: sample pre-auth file plus insurer rules, run through TradeGuard-style checks.
- ☐ Load 2–3 public NABH standards documents and sample SOPs into Patram for a demo of pain point 8.
- ☐ Find one design-partner hospital (100–300 beds) for a free 60–90 day pilot, in line with our trade pilot offer.
- ☐ Package a one-page “AI readiness check” for hospitals based on the book’s six-dimension maturity assessment.
Open questions:
- Which HIS systems are most common in our target hospitals, and do they have APIs?
- Do we partner for Indian-language speech (pain points 3 and 5) or build it?
- Which drug database could we license for pain point 10?
- Would any module be treated as software as a medical device by CDSCO? Needs a legal view before we pitch pain points 10–11.
- Can we get real Indian figures (claim deduction rates, discharge times) to replace the NHS and US numbers before external use?

# Personas: a day in the life, and how AI changes it
Twenty-one hospital roles, each with what their day looks like today, where time and money are lost, what AI changes, how the game layer applies and how success is measured. Days are typical of a 200-bed Indian multi-specialty hospital and must be checked in staff interviews before external use.

## How each vertical maps to the CEO’s reading
The UK chapters give four tests for every AI idea: how risky it is (Ch 1 Risk-Impact framework), how good the data must be (Ch 5 data readiness levels 1–5), how it usually fails (Ch 4 and Ch 6), and what governance it needs (Ch 3 and Ch 6). Applied to each vertical, they say where to start and what to leave for later.

| Vertical | Risk quadrant (Ch 1) | Data level needed (Ch 5) | Most likely failure (Ch 4, 6) | Governance must-have (Ch 3, 6) |
| Ward doctors and nurses | Low risk, high frequency (scribes, summaries, handovers) | Level 2–3 | Tool does not fit the ward routine; staff fall back to ChatGPT (“shadow AI”) | Human sign-off, audit log, approved assistant |
| ICU / CCU | Medium risk (deterioration alerts) | Level 4: near-real-time vitals | Alert fatigue; model drift (the sepsis case study) | Alert acceptance above 60%, drift checks, suspension triggers |
| Surgery and post-op | Low for documentation; medium for post-op risk flags | Level 3–4 | OT and ward data in separate systems | WHO checklist logging, implant traceability |
| Medical specialists | Low for letters and summaries; medium for worklist triage; high for diagnosis | Level 3 (low), 4–5 (high) | Models validated abroad fail on Indian patients (Watson lesson) | Local validation, explanations shown, no diagnosis in phase 1 |
| Dieticians | Low to medium (plans approved by dietician) | Level 3: labs and diagnoses linked | Incomplete labs give wrong plans | Dietician sign-off, source labs shown |
| Diagnostics (lab, ECG/ECHO, radiology) | Medium for worklist priority; high for image or tracing interpretation | Level 4: LIS, PACS, DICOM linked | Subgroup bias; device and protocol drift | Regulated-device check (CDSCO), subgroup testing, partner with cleared vendors |
| Bed and OT command centre | Medium (operational forecasts) | Level 4: real-time bed status | Stale data; forecasts nobody trusts | Forecast error tracked; the NHS A&E forecasting case (Ch 5) as the model |
| Stores and supply chain | Low risk, high value | Level 2–3: clean item master | Messy item names and units | Chain-of-custody audit trail (Ch 3 pharma supply chain section) |
| Attenders and support staff | Low | Level 2 | Low adoption if the app is complex | Simple task app, voice and local language |

The pattern: start every vertical with its low-risk work (documents, scheduling, stock, tasks), prove value and build the data, then move to medium-risk alerts and forecasts. Leave image and tracing interpretation to CDSCO-cleared partner tools; LiquidMind wraps them with workflow, not diagnosis.

## Clinical floor
Each persona follows the same pattern: the day today, where it breaks, what AI changes (with its risk level), the game hook and the metrics.

### 1. Ward doctor / resident
- Day today: 7:30 handover from night team → 8:30 rounds with consultant, writing orders by hand → 11:00 admissions and case sheets → 14:00 chasing reports, calling insurance desk → 17:00 discharge summaries → night duty every 3–4 days.
- Where it breaks: Most of the day goes to writing and chasing, not patients. Discharge summaries pile up in the evening and block beds.
- AI change (low risk): Ward-round scribe that drafts progress notes and orders for sign-off; auto-drafted discharge summaries; one inbox of pending results with abnormal ones on top; Ask Vaidya for protocols.
- Game hook: “Discharge by noon” team mission; Eagle Eye badge for catching AI errors.
- Metrics: Notes signed same day; discharge decision-to-summary time; after-hours documentation minutes.

### 2. Ward nurse
- Day today: 7:00 handover at bedside → vitals for 8–12 patients → 9:00 medicine round → dressings, IV lines, transfers → charting on paper and again in the HIS → 14:00 handover.
- Where it breaks: Double charting; rushed handovers lose details; medicine rounds slip when the ward is busy.
- AI change (low risk): Voice charting; SBAR handover drafts; medicine-due list with barcode check; early-warning score flags (rule-based).
- Game hook: Handover Hero streak; team mission “100% medicines charted on time”.
- Metrics: Charting minutes per shift; late or missed doses; handover duration.

### 3. ICU and CCU staff (intensivist, ICU nurse, cardiac care nurse)
- Day today: Continuous monitoring of 8–20 beds; hourly vitals and fluid charts; ventilator and infusion checks; ABG and lab reviews; twice-daily multi-disciplinary rounds; family briefings; constant alarms from monitors.
- Where it breaks: Alarm overload (most alarms need no action); charting takes nurses away from the bed; early deterioration is missed in the noise; families get inconsistent updates.
- AI change (medium risk): Auto-captured vitals into the chart; a daily ICU round summary per patient (trends, lines and tubes days, pending tests); deterioration risk flags tuned with ICU staff, with acceptance rate tracked; family update drafts in their language.
- Game hook: Team mission “every alert acknowledged or explained”; badge for flagging a wrong alert, so the model improves. No points for alert volume.
- Metrics: Alert acceptance rate (keep above 60%, per Ch 6); time from flag to review; central-line and ventilator days; nurse charting time.

### 4. Attenders (ward attendants, patient care assistants)
- Day today: Shift patients to scans and OT; help with feeding, bathing and mobility; fetch samples, reports and medicines; respond to call bells. Work arrives by shouting, phone and paper slips.
- Where it breaks: Requests get lost; patients wait for transport to scans; nobody knows who is free.
- AI change (low risk): A simple task app (voice, Kannada/Hindi) that assigns the nearest free attender to each request and shows the queue; scan and OT transport timed to the schedule.
- Game hook: Team “on-time transfers” streak; recognition badges shown on the ward board.
- Metrics: Request-to-pickup time; scans and OT starts delayed for transport; requests completed per shift.

### 5. Support staff (housekeeping, linen, biomedical, porters)
- Day today: Bed cleaning after discharge; infection-control cleaning; linen rounds; equipment breakdown calls; waste segregation.
- Where it breaks: Clean beds are not reported quickly, so beds look occupied; equipment repairs are tracked on paper.
- AI change (low risk): Automatic cleaning task when a discharge is confirmed; “bed ready” one-tap update to the command centre; equipment breakdown tickets with predicted repair time.
- Game hook: Feeds the bed allocation game below: housekeeping teams earn points for bed turnaround within target with the cleaning checklist complete.
- Metrics: Discharge-to-bed-ready time; cleaning checklist compliance; equipment downtime.

## Surgery and post-operative care

### 6. General surgeon
- Day today: 7:30 ward round of post-op patients → 8:30 first OT case (often late: consent, labs, pre-auth or blood not ready) → 3–5 cases → operation notes between cases → OPD in the evening → calls from the ward at night.
- Where it breaks: First-case delays ripple through the day; op notes are short or late; implants and consumables used are not recorded properly, so bills and claims are wrong.
- AI change (low risk): OT readiness board with gaps routed to the right team; WHO checklist assistant; dictated op notes with implants and batch numbers; post-op orders drafted from the procedure.
- Game hook: Team mission “first case on time all week”; Zero Delay badge for the OT team.
- Metrics: First-case on-time start; cases delayed for paperwork; op note completeness; implant billing errors.

### 7. Orthopaedic surgeon
- Day today: Fracture and joint-replacement OPD with X-ray reviews → trauma cases from the ER → elective knee and hip replacements → implant choice and sizing with the vendor rep in the OT → follow-up X-rays and physiotherapy plans.
- Where it breaks: Implant stock is often vendor consignment, tracked on paper; the right size is not always on the shelf; insurance packages cap implant costs; physiotherapy follow-up drops off after discharge.
- AI change (low to medium risk): Implant availability check by size before the case; implant-to-package match for the insurer (TariffIQ-style); structured op notes; a home exercise plan sent by WhatsApp with daily check-ins after discharge.
- Game hook: Shared with stores: “100% implant traceability” mission (every implant scanned to a patient); patient recovery streaks shown to the care team.
- Metrics: Cases cancelled for missing implant sizes; implant claim deductions; physiotherapy adherence at 2 and 6 weeks; readmissions within 30 days.

### 8. Post-operative recovery team (recovery nurses, ward nurses, physiotherapists, surgeon on call)
- Day today: Patients arrive from OT to recovery, then the ward; pain scores, wound checks, drains, mobilisation; physiotherapy sessions; discharge teaching; after discharge, follow-up mostly by the patient calling in.
- Where it breaks: Early warning signs after surgery (fever, wound infection, low urine output) are spotted late; discharge teaching is rushed; no structured follow-up at home.
- AI change (medium risk): Post-op pathway tracker per procedure (day-by-day milestones: drain out, walking, diet); flags when a patient falls behind the pathway; discharge instructions in the patient’s language; home follow-up by WhatsApp with photo wound checks reviewed by a nurse.
- Game hook: Team mission “pathway milestones met on time”; patients’ own recovery streaks (opt-in) for exercises and wound photos.
- Metrics: Length of stay versus pathway; surgical site infection rate; 30-day readmissions; follow-up completion.

## Medical specialists and dieticians
For every specialist, phase 1 AI handles the paperwork, scheduling and follow-up around the specialty. Reading ECGs, scans or biopsies stays with the doctor, or with a CDSCO-cleared partner tool later.

### 9. Cardiologist
- Day today: CCU round → cath lab (angiograms, angioplasty with stents, valve procedures) → ECHO and ECG reviews → OPD of 30–50 patients → emergency calls for heart attacks at any hour.
- Where it breaks: Heart-attack (STEMI) patients lose minutes while the team is assembled; stents and valves are high-value consignment stock tracked on paper; coronary stent bills must respect NPPA price caps; heart-failure patients are readmitted because nobody checks on them at home.
- AI change: STEMI pathway coordinator that alerts the cath lab team and runs a visible clock (low risk: coordination only); cath lab report drafted from structured findings; stent and valve scan-to-patient traceability with a price-cap check on the bill; heart-failure home follow-up (daily weight and symptoms by WhatsApp, flagged to a nurse).
- Game hook: Team mission “door-to-balloon within target”; Full Trace badge for 100% implant traceability.
- Metrics: Door-to-balloon time; implant traceability; billing errors on implants; heart-failure readmissions at 30 days.

### 10. Pulmonologist
- Day today: Asthma and COPD OPD → lung function tests (spirometry) → bronchoscopies → TB diagnosis and treatment → ICU ventilator consults; seasonal surges with pollution and infections.
- Where it breaks: TB cases must be notified to the national system (Ni-kshay), which is manual and often late; inhaler technique is poor and patients relapse; PFT reports are typed by hand.
- AI change (low risk): TB notification form pre-filled from the record for one-click submission; PFT report draft from the machine output; inhaler technique videos and adherence reminders in the patient’s language; seasonal demand forecast shared with the command centre.
- Game hook: Team mission “every TB case notified within 24 hours”.
- Metrics: TB notification time and completeness; COPD readmissions; PFT report turnaround.

### 11. Nephrologist and dialysis unit
- Day today: Dialysis unit runs 2–3 shifts of sessions, most patients three times a week → CKD OPD → transplant work-ups → ward consults for kidney injury.
- Where it breaks: Chair scheduling on registers; missed sessions are not followed up; dialysers and tubing run short; each session under a government scheme or insurer needs its own claim paperwork.
- AI change (low risk): Dialysis chair scheduler with automatic reminders and missed-session follow-up; monthly lab trend summary per patient; consumables forecast tied to the schedule; batch claim builder for sessions (TradeGuard-style checks).
- Game hook: Team mission “zero missed sessions without follow-up”; stores league points for zero dialyser stock-outs.
- Metrics: Chair utilisation; missed sessions; claim turnaround per session; consumable stock-outs.

### 12. Gastroenterologist
- Day today: Endoscopy and colonoscopy lists → liver clinic → ward consults for GI bleeds → report writing between procedures.
- Where it breaks: Poor bowel preparation forces repeat colonoscopies; reports are written late; scope disinfection must be logged for each use, usually on paper.
- AI change (low risk): Bowel-prep instructions and timed reminders in the patient’s language with a check-in the day before; endoscopy report drafted from structured findings and images selected by the doctor; scope reprocessing log with scan-to-patient traceability.
- Game hook: Team mission “adequate prep rate above target”; endoscopy unit badge for 100% reprocessing logs.
- Metrics: Adequate bowel-prep rate; repeat procedures; report turnaround; reprocessing log compliance.

### 13. ENT surgeon
- Day today: High-volume OPD with ear, nose and throat endoscopy → audiometry reviews → minor procedures → surgeries (sinus, tonsils, ear, occasionally cochlear implants).
- Where it breaks: Very short OPD consults leave thin notes; audiogram reports are typed; implant cases need long paperwork for schemes and insurers.
- AI change (low risk): OPD scribe tuned for ENT templates; audiogram report draft from the device output; implant case checklist and document pack for scheme or insurer approval.
- Game hook: Daily mission “all OPD notes signed by end of clinic”.
- Metrics: Documentation minutes per patient; audiology report turnaround; implant approval time.

### 14. Neurologist
- Day today: Stroke emergencies (time-critical clot-busting window) → epilepsy and headache OPD → EEG and nerve conduction reviews → MRI coordination → rehab planning.
- Where it breaks: Stroke patients lose time waiting for CT and the team; seizure diaries are on paper or memory; rehab follow-up drops.
- AI change: Stroke code coordinator (alerts team, holds CT slot, starts the clock: low risk); EEG report drafting from structured findings (medium risk, doctor signs); WhatsApp seizure diary for epilepsy patients, summarised before each visit.
- Game hook: Team mission “door-to-needle within target”.
- Metrics: Door-to-CT and door-to-needle times; seizure diary completion; rehab follow-up rate.

### 15. Dietician
- Day today: Screen new admissions for nutrition risk → plan therapeutic diets (diabetic, renal, low-salt cardiac, liver, post-surgery) → send diet orders to the kitchen → counsel patients at discharge → OPD counselling.
- Where it breaks: Too many patients per dietician, so plans are generic; kitchen orders on paper cause wrong trays; plans ignore food habits (vegetarian, regional food).
- AI change (low to medium risk): A draft diet plan per patient from diagnosis, latest labs (for example creatinine, potassium, HbA1c), allergies and food preferences, for the dietician to edit and approve; diet orders sent to the kitchen; a discharge diet sheet in the patient’s language with local food examples.
- Game hook: Daily mission “every new admission screened within 24 hours”.
- Metrics: Admissions screened within 24 hours; wrong-tray incidents; time per diet plan.

## Diagnostics
Diagnostics is where the book’s warnings bite hardest: image and tracing AI trained abroad may not work on Indian patients or on the hospital’s own machines (Ch 4 Watson lesson, Ch 6 distribution shift). So LiquidMind’s role is the workflow around the test: preparation, scheduling, tracking, reporting and communication.

### 16. Phlebotomist and lab technician (para staff doing blood work)
- Day today: 5:00–7:00 ward sample rounds → labelling tubes → sample reception and centrifuge → analyser runs → daily quality-control runs → verifying and releasing results → phoning critical values → reagent stock checks.
- Where it breaks: Wrong tube or label, clotted or haemolysed samples mean recollection and an unhappy patient; critical values take several calls to reach a doctor; QC is logged on paper.
- AI change (low risk): Ward draw list with the right tubes per test and printed barcode labels; sample tracking from bed to result; automatic critical-value call chain until a doctor acknowledges; QC log with standard rule checks; reagent forecast from test volumes.
- Game hook: Team mission “zero recollections this week”; Steady Hand badge.
- Metrics: Sample rejection and recollection rate; turnaround time by test; critical-value notification time.

### 17. Cardiac diagnostics technician (ECG, ECHO, TMT, Holter)
- Day today: ECGs on request in wards and the ER → assisting ECHO studies → treadmill tests → fitting Holter monitors. ECGs are often printed and shared with the cardiologist by phone photo.
- Where it breaks: Chest-pain ECGs in the ER wait in the same queue as routine ones; phone photos are not in the record; ECHO measurements are retyped into reports.
- AI change (low to medium risk): One digital ECG worklist with ER chest-pain requests on top and a 10-minute timer; tracings filed to the record, not phone galleries; ECHO measurements flow into the report template for the cardiologist to complete. The machine’s own interpretation is shown as device output; the cardiologist confirms.
- Game hook: Team mission “ER chest-pain ECG within 10 minutes”.
- Metrics: ER ECG door-to-ECG time; request-to-report time; ECGs filed in the record.

### 18. Radiographer (X-ray, CT and MRI technologist)
- Day today: Patient preparation and safety screening (metal implants and pacemakers for MRI; kidney function and allergy checks before CT contrast) → positioning and scanning → repeat images when motion spoils them → managing ER walk-ins against booked slots.
- Where it breaks: Scans are cancelled for poor preparation (not fasting, no creatinine result); safety forms are filled in a rush; scanners sit idle while others queue.
- AI change (low risk): MRI safety checklist pre-filled from the record (including implants from op notes); contrast check that flags missing kidney function or a known allergy; preparation instructions and reminders to patients; a scanner schedule that fits ER cases with the least disruption.
- Game hook: Team mission “zero cancellations for preparation”.
- Metrics: Scanner utilisation; preparation-related cancellations; repeat scans; safety screening completion.

### 19. Radiologist
- Day today: Long worklist of X-rays, CTs and MRIs → comparing with old scans → dictating reports → calling doctors about urgent findings → night reporting, often by teleradiology.
- Where it breaks: Urgent scans can sit behind routine ones; old scans and clinical history are hard to find; urgent findings are phoned without a record.
- AI change: Report drafted from dictation into structured templates (low risk); prior scans and the clinical question pulled up automatically (low risk); urgent-finding communication loop with acknowledgement (low risk). Worklist triage by an image AI is medium risk and only through a CDSCO-cleared partner, with local validation and subgroup testing first (Ch 4, 6).
- Game hook: Team mission “every urgent finding acknowledged within 30 minutes”. No points for report volume.
- Metrics: Report turnaround (ER versus routine); urgent-finding acknowledgement time; addendum and discrepancy rate.

## Operations
Front desk, insurance desk, pharmacy and case workers are covered in the BRD and FRD tabs. Two more operations roles carry the biggest money and flow problems.

### 20. Bed and OT command centre (operations manager, bed manager, OT coordinator)
- Day today: Morning bed meeting with a printed census → phone calls to every ward for discharges → matching ER and planned admissions to beds by type (general, private, ICU, HDU, isolation, paediatric) → OT list juggling for emergencies → evening crunch when discharges and admissions collide.
- Where it breaks: Bed status is out of date; post-op ICU beds are not held for big surgeries, so cases get cancelled; ER patients wait for beds that are actually empty but not cleaned or not updated.
- AI change (medium risk, operational): Live bed board fed by discharges, cleaning and transfers; 24–48 hour forecast of admissions and discharges by bed type; automatic post-op bed reservation from the OT list (an ICU bed held for every cardiac surgery); suggestions for the best bed for each waiting patient, confirmed by the bed manager. The NHS case in Ch 5 (A&E demand forecasting on joined-up data, up to 40% fewer bed shortages) is the reference.
- Game hook: The bed allocation game below.
- Metrics: ER wait for a bed; bed turnaround time; OT cancellations for no post-op bed; occupancy by ward type; forecast error.

### 21. Stores and supply chain manager (central store, OT store, procurement)
- Day today: Indents from wards and OTs → issuing consumables (gloves, syringes, catheters, sutures) → tracking high-value implants and consignment stock (heart valves, stents, joints) → purchase orders and vendor follow-up → expiry checks → equipment AMC (maintenance contract) renewals → monthly stock audit.
- Where it breaks: Item names and units are messy (the same glove listed five ways); OT stock-outs cancel cases while other items expire on shelves; consignment implants used in surgery are not always billed or reported to the vendor; import paperwork for equipment is slow.
- AI change (low risk): Item master clean-up (matching duplicates, standard units) using TariffIQ-style classification; consumption forecast per item tied to the OT and admission schedule; par levels per ward and OT; implant consignment reconciliation (used in OT = billed = reported to vendor); expiry alerts with first-expiry-first-out picking; procurement and import desk with HS codes, document checks and vendor screening (TariffIQ, TradeGuard, Dwarpal).
- Game hook: The supply chain game below.
- Metrics: OT cases delayed for stock; stock-out days; expiry write-offs (₹); implant reconciliation rate; inventory days on hand; purchase order cycle time.

## Gamified operations
The CEO’s two examples (stores procurement, and bed allocation across ward types and OTs) become two full games. Both use the same engine as the rest of Vaidya (XP, missions, badges, team leagues) and both include a drill mode that doubles as staff training.

### Game 1: Stock Keeper (stores and supply chain)
- Players: Central store, OT store, ICU and dialysis sub-stores, ward in-charges (for indents), procurement.
- The board: A shelf map where every item is a tile coloured by status: healthy, low, near expiry, expired. High-value implants (heart valves, stents, joints, cochlear implants) sit in a locked “vault” section showing scan status for each unit.
- Daily missions: Clear every red tile (reorder, transfer to a ward that uses it, or return to vendor); pick first-expiry-first-out; scan every implant used in today’s OT cases to a patient.
- Weekly missions: Zero OT delays for stock; Full Trace (100% of implants reconciled: used = billed = reported to vendor); clean 20 duplicate items in the item master.
- Points for: Forecast accuracy (actual use within the forecast band); ₹ of expiry avoided; implant reconciliation; purchase orders placed before reorder level.
- Never points for: Using fewer gloves, masks or other protective items, or switching to cheaper substitutes. Consumption per case is shown for information only. Savings must come from waste and expiry, not from patient or staff safety.
- Drill mode: “Monsoon dengue surge”: demand for IV fluids, platelet kits and test kits jumps; players set par levels and see how many stock-outs they avoided.
- League: Store versus store; wards ranked on indent accuracy.

### Game 2: Flow Master (beds, wards and OTs)
- Players: Bed manager, ward in-charges, housekeeping, case workers, ER team, OT coordinator.
- The board: A floor plan of every bed by type (general, private, ICU, CCU, HDU, isolation, paediatric, day care), coloured as occupied, discharge expected today, cleaning, ready, or held for a post-op patient. The OT schedule runs down one side; the ER waiting queue down the other.
- Play: Drag a waiting patient onto a bed. Vaidya suggests the best match (bed type, gender ward, isolation need, nearness to the treating team); the bed manager confirms.
- Points for: Right bed first time (no transfer needed within 24 hours); every post-op bed held for its OT case; ER bed wait under target; housekeeping turnaround within target with the cleaning checklist complete; discharge paperwork ready before noon once the doctor has decided.
- Safety rules: Clinical priority always comes first (ER triage order cannot be changed by the game); no points for discharging earlier, only for having paperwork ready after the doctor’s decision.
- Drill mode: “Friday evening surge” and “mass casualty” simulations with a timer, used for training.
- League: Wards and housekeeping teams on flow metrics; the whole hospital on a weekly “flow score” shown to leadership.

## Success metrics of AI enablement
AI enablement succeeds in layers, and each layer depends on the one before: staff must use the tools, trust them for good reasons, save time, improve patient outcomes and then show money. The book’s warning (Ch 2) is that most hospitals report tools deployed and stop there. The scorecard below measures every layer for every vertical.

| Vertical | Adoption | Quality and trust | Efficiency | Patient outcome | Financial |
| Ward doctors and nurses | Weekly active users; % notes via AI | % drafts edited or rejected (healthy, not zero); errors caught | Documentation minutes per patient or shift | Late or missed doses | Overtime hours |
| ICU / CCU | Flags reviewed | Alert acceptance above 60%; drift checks passed | Charting time per nurse | Time from flag to review; ICU length of stay | ICU bed-days |
| Surgery and post-op | Cases with AI op notes | Op note completeness; checklist compliance | First-case on-time start | Surgical site infections; 30-day readmissions | Implant billing errors (₹) |
| Specialists | Specialty templates in use | Report sign-off without major edits | Report and letter turnaround | Door-to-balloon, door-to-needle; readmissions | Repeat procedures avoided |
| Dieticians | Plans drafted by AI | Plans approved without major change | Time per plan | Admissions screened within 24 h | Wrong-tray waste |
| Diagnostics | Requests on the digital worklist | Recollection rate; urgent-finding acknowledgement | Turnaround time by test | ER ECG within 10 min | Scanner utilisation |
| Bed and OT command centre | Moves made on the live board | Forecast error; right bed first time | Bed turnaround; ER bed wait | ER waiting harm incidents | OT cancellations; bed occupancy |
| Stores and supply chain | Items on forecast | Item master accuracy; implant reconciliation | Purchase order cycle time | OT delays for stock | Expiry write-offs; inventory days |
| Attenders and support | Tasks through the app | Tasks done in target time | Request-to-pickup time | Transport delays to scans and OT | Equipment downtime |

Hospital-level targets for a 12-month programme (to agree with the client): move from maturity level 1–2 to level 3 on the Ch 2 model; at least 5 AI uses live with named owners and audit logs (the Ch 2 bar for level 4 readiness); every live AI use monitored weekly for accuracy, acceptance and drift (Ch 6); no AI-linked patient-safety incident.
All targets are to be set from a 2-week baseline at the client hospital, not assumed. Numbers shown in the prototype are illustrative.

## What still needs web research and staff interviews
This tab was written from the CEO’s six chapters and general knowledge of Indian hospital operations. Firecrawl and web search were not available, so nothing here is backed by fresh web sources yet.
- ☐ Connect Firecrawl and pull current sources for: NABH standards, NPPA implant price caps, Ni-kshay TB notification rules, PM-JAY package rules, CDSCO guidance on AI as a medical device, and Indian benchmarks (ER wait, bed turnaround, claim deductions)
- ☐ Shadow 1–2 days in a partner hospital: one ward, the ICU, the OT complex, the lab and the central store, to confirm the “day today” lines
- ☐ Interview one person per vertical (21 roles) with the same five questions: what fills your day, what wastes it, what you would hand to an assistant, what you would never hand over, how you would know it worked
- ☐ Validate the two games with a store keeper and a bed manager before building them in full
- ☐ Replace every illustrative number with the hospital’s own baseline

# BRD: Vaidya, a gamified AI co-pilot for hospitals
Business requirements for a clickable, high-fidelity prototype to show hospital clients. “Vaidya” is a working name.

## Background and CEO direction
We will build one hospital AI product with a separate workspace for each staff group. All workspaces draw on one shared knowledge source, and a game layer rewards safe, verified use of AI. The first version is a clickable prototype on synthetic data, to show to hospital clients.
The CEO’s input, and how this BRD reads each part:

| CEO’s words | What it means for the product | In the prototype |
| “Gamify the experience” | Missions, XP, levels, badges, streaks and team leagues that reward verified, safe AI use and learning, not speed | Fully working on the front end (local state) |
| “Addressing needs of various cohorts” | A role-based workspace for each of 7 cohorts, with its own AI tools, missions and metrics | 7 cohort workspaces plus a leadership view |
| “Build it onto a hosted site” | A public demo URL | Deployed on Vercel |
| “Vercel, Next is front end” | Next.js (App Router) on Vercel | Yes |
| “RAG for PDF” | Staff ask questions of SOPs, NABH standards, insurer policies and formularies; answers cite the page | Simulated: canned answers with real-looking citations and a PDF viewer |
| “MCP for db we might give it access to” | Later, a read-only MCP connection to the hospital’s HIS database feeds patient, bed and claim data | Simulated: a “Connected sources” screen and mock data behind an adapter |
| “Crawl too” | A crawler keeps public sources current (insurer rules, IRDAI circulars, CDSCO drug alerts, PM-JAY package lists) | Simulated: crawl jobs with status and last-run times |
| “Data store on one source” | One knowledge hub and one data layer that every cohort uses; no copies per department | One mock data layer and one knowledge hub, shared by all screens |

The cohorts named by the CEO are doctors, surgeons, nurses, front desk, case workers, insurance agents and the pharmacy store. We read “general” as general physicians, grouped with doctors. A leadership view is added because hospital owners are the buyers.

## Objectives and demo success criteria
The prototype has one job: get a hospital to agree to a paid or free pilot after a 10-minute demo.
Business objectives
- Show that one AI product serves every major staff group, not just doctors.
- Show measurable value per role: time saved, claims approved faster, fewer errors.
- Show that gamification drives adoption safely, which is the book’s main reason AI pilots fail (staff do not use the tools).
- Show that governance (citations, sign-off, audit trail) is built in.
- Reuse LiquidMind’s existing strengths: TradeGuard-style document checks, TariffIQ-style classification, Patram-style cited Q&A, Dwarpal-style screening.
The demo succeeds when
- A viewer can switch between every workspace in under 5 seconds each.
- Each cohort shows at least two AI features that look real, with realistic Indian hospital data.
- Completing a task visibly earns XP, moves a mission bar and can unlock a badge.
- Every AI answer shows its source, and every AI draft needs a human to approve it.
- The site loads on a laptop and a tablet without errors, from a public Vercel URL.

## Scope
The prototype is front end only. Anything that needs a server, a model or a database is simulated behind an adapter, so a real backend can replace it later without redesigning screens.

| Area | In the prototype | Not in the prototype (later phases) |
| Front end | Next.js app, all screens below, responsive for laptop and tablet | Native mobile apps |
| Hosting | Vercel, public demo URL | Hospital on-premise deployment |
| Login | Demo role picker, no passwords | Real login, SSO (edge.liquidmind.ai), role permissions |
| AI answers | Pre-written responses that stream in like a real model | Live LLM calls (Claude via AWS Bedrock) |
| RAG over PDFs | Sample PDFs (synthetic SOPs and policies) with highlighted citations | Real ingestion, chunking, embeddings, vector search |
| Hospital database | Mock JSON data behind a DataSource adapter labelled “via MCP” | Read-only MCP server on the hospital HIS |
| Web crawl | Mock crawl jobs and sources list | Scheduled crawler with change alerts |
| Gamification | Full XP, levels, missions, badges, leagues, saved in the browser | Server-side scores, admin rules editor |
| Voice | A “record” button that plays back a scripted transcript | Real speech-to-text in Indian languages |
| Data | Synthetic patients, staff, claims, stock; fictional hospital and insurers | Any real patient data |

Out of scope for every phase until clinically validated: diagnosis, image reading, treatment recommendations, or anything CDSCO would regulate as a medical device.

## Cohorts and their needs
Each cohort gets its own workspace with AI tools for its top needs. Pain point numbers refer to the Strategy tab.

| Cohort | Top needs | AI tools in their workspace | Headline metric | Pain points |
| Doctors (consultants, general physicians, residents) | Less typing; patient context before the visit; quick protocol answers; faster discharge summaries | Ambient scribe, pre-visit patient brief, Ask Vaidya, discharge summary drafter | Documentation minutes per patient | 3, 4 |
| Surgeons | Safe, on-time OT lists; consent and pre-op readiness; operation notes; implant records for billing | OT board with readiness score, WHO checklist assistant, op-note dictation, implant and consumable log | Cases started on time; pre-op gaps caught | 3, 4, 9 |
| Nurses | Less double charting; clean shift handovers; medicine rounds on time | Voice charting, SBAR handover drafter, medication-due list, task list | Charting minutes per shift | 5, 10 |
| Front desk | Fewer repeat calls; faster registration; shorter queues | WhatsApp and call inbox run by an AI agent, document scan for registration, queue board | Registration time; calls handled by AI | 6, 7 |
| Case workers (care coordinators, medical social workers) | Discharges not stuck on paperwork; follow-ups done; patients linked to schemes | Discharge readiness board, follow-up planner, scheme eligibility checker (PM-JAY and state schemes) | Discharges before noon; follow-up completion | 4, 6, 12 |
| Insurance agents (TPA and insurance desk) | Pre-auths approved first time; fewer insurer queries; fewer deductions | Pre-auth builder with readiness score, query reply drafter, coding assistant, claims board, denial analysis | Insurer queries per claim; deductions % | 1, 2 |
| Pharmacy store | Safe dispensing; no stock-outs or expiry losses; clean procurement and imports | Prescription reader and checker, stock and expiry alerts, procurement and import desk, vendor screening, recall tracer | Errors intercepted; expiry write-offs | 9, 10 |
| Leadership (owner, CEO, medical director) | Proof of value; adoption; governance | Hospital AI level, value dashboard, department league, audit log, knowledge sources | Time saved; revenue recovered; adoption | All |

Shared by every cohort: Ask Vaidya (cited answers from the one knowledge hub), missions and XP, the training arena, and the audit trail.

### Extended workspaces (added 29 Dec 2026)
The CEO’s second input widened the roles to specialists, diagnostics, ICU, dieticians, support staff and operations. Day-in-the-life detail for all 21 roles is in Personas. The prototype adds these workspaces:

| Workspace | Roles covered (Personas tab number) | Core of the screen |
| Specialty views inside Doctors | Cardiology (9), Pulmonology (10), Nephrology and dialysis (11), Gastroenterology (12), ENT (13), Neurology (14), Orthopaedics (7) | A specialty switcher that changes patient lists, templates, Ask Vaidya prompts and one specialty widget each |
| ICU / CCU | ICU and CCU staff (3) | Bed grid with vitals trends, round summaries, deterioration flags with acceptance tracking |
| Post-op recovery inside Surgeons | Post-op team (8) | Procedure pathway tracker and home follow-up |
| Diagnostics | Lab and phlebotomy (16), cardiac diagnostics (17), radiographer (18), radiologist (19) | Sample tracker, ECG worklist, scan prep and safety, report drafting, urgent-finding loop |
| Dietician | Dietician (15) | Screening list, AI-drafted diet plans, kitchen orders |
| Support and attenders | Attenders (4), support staff (5) | Simple task app with voice and local language |
| Operations command centre | Bed and OT command centre (20) | The Flow Master game board |
| Stores and supply chain | Stores and procurement (21) | The Stock Keeper game board |


## Gamification principles and safety rules
In a hospital, a badly designed game can push staff to rush or to accept AI output without checking it. So the game rewards care, accuracy and learning, never speed or volume.
What earns points
- Reviewing and approving an AI draft (note, summary, claim, handover) after checking it.
- Catching an AI mistake and correcting it. This earns more than approving, so staff are rewarded for staying alert.
- Finishing a training challenge in the arena.
- Team outcomes: zero-query claim weeks, on-time handovers, discharges before noon.
- Daily streaks of using the tools.
Safety rules (must hold in every screen)
- No points for patient volume, speed alone or number of patients seen.
- No points for approving an AI draft in under a set minimum review time (prototype: 10 seconds), to discourage blind approval.
- Leaderboards are by department or team, not by individual. Individuals see only their own progress.
- No game element on clinical decisions themselves (diagnosis, dosage choice).
- Every AI output carries a source and a human sign-off, whether or not points are earned.
Progress levels mirror the 5-level AI maturity model from the CEO’s reading, so the game and the adoption story match:

| Level | Staff title | Hospital meaning |
| 1 | Newcomer | Has not used AI tools yet |
| 2 | Explorer | Uses AI tools sometimes |
| 3 | Practitioner | Uses AI tools daily, with checks |
| 4 | Champion | Catches AI errors and helps others |
| 5 | Mentor | Trains colleagues; trusted reviewer |


## Business requirements

| ID | Requirement | Priority |
| BR-01 | One product with a workspace for every role group: 7 core cohorts, 6 extended workspaces, specialty views for doctors, and a leadership view | Must |
| BR-02 | All workspaces read from one shared knowledge hub and one data layer | Must |
| BR-03 | Staff can ask questions in plain language and get answers that cite the source document and page | Must |
| BR-04 | Every AI draft is shown as a draft and needs a named person to approve, edit or reject it | Must |
| BR-05 | A game layer (XP, levels, missions, badges, streaks, team leagues) that follows the safety rules above | Must |
| BR-06 | A training arena with short “spot the error” challenges for each cohort | Must |
| BR-07 | Leadership sees value (time saved, money recovered), adoption and the hospital’s AI level | Must |
| BR-08 | An audit trail records every AI suggestion, edit and approval | Must |
| BR-09 | A “Connected sources” screen shows PDFs, crawled web sources and the hospital database (via MCP) feeding the hub | Must |
| BR-10 | Indian context throughout: rupees, Indian names, NABH, PM-JAY, ABHA, TPAs, Hindi or Kannada patient messages | Must |
| BR-11 | Hosted on a public Vercel URL, works on laptop and tablet | Must |
| BR-12 | All data is synthetic and the hospital, insurers and TPAs are fictional; a banner says so | Must |
| BR-13 | The front end calls AI, data and crawl features through adapters, so a real backend can be plugged in later | Should |
| BR-14 | Patient-facing messages are shown in English plus one Indian language | Should |
| BR-15 | Light and dark themes | Could |

Added with the extended workspaces:

| ID | Requirement | Priority |
| BR-16 | Specialty views for 7 specialties inside the Doctors workspace | Must |
| BR-17 | ICU/CCU, Diagnostics, Dietician, Support and attenders, Operations command centre, and Stores workspaces | Must |
| BR-18 | Two operations games, Stock Keeper and Flow Master, each with a drill mode for training | Must |
| BR-19 | Supply chain scoring never rewards using less protective equipment or cheaper substitutes; bed scoring never overrides clinical priority | Must |
| BR-20 | Image and tracing interpretation is shown only as “partner or device output”, never as Vaidya’s own diagnosis | Must |


## Assumptions, constraints and risks
Assumptions
- The demo audience is a hospital owner, CEO or medical director, with department heads joining.
- A mid-size multi-specialty hospital (about 200 beds) in Bengaluru is the reference setting.
- The client will judge the prototype on look, flow and fit to their staff, not on live AI.
Constraints
- No backend, database or live model in this phase.
- No real patient data, real insurer names or real hospital brands anywhere in the prototype.
- Metrics shown in the demo are illustrative and labelled as such.
Risks and mitigations

| Risk | Mitigation |
| Client thinks the AI is live and asks for a trial on real data next week | Banner: “Prototype with synthetic data”; say in the demo what is simulated; offer a pilot plan |
| Gamification looks childish to senior doctors | Calm visual style; XP framed as “impact” and “time returned to patients”; leagues are team-level |
| Game pushes unsafe behaviour | Safety rules in this BRD are acceptance criteria in the FRD |
| Claims or numbers in the demo cannot be backed up | Label all numbers “illustrative”; no real-world performance claims |
| Scope creep during the build | Build plan phases; anything not in the FRD waits for the next version |


# FRD: Vaidya prototype
Functional requirements, screen by screen. Every requirement has an ID (FR-xx) and acceptance criteria so Claude Code can build and check it.

## App map
The app has three layers: a shared layer every workspace reads from, role workspaces in four groups (clinical, diagnostics, operations, leadership), and a game layer that every workspace feeds.
[IMAGE]
Workspaces also send tasks to each other (a surgeon sends a missing pre-auth to the insurance desk; a case worker nudges the doctor for a discharge summary). Each task lands in the other cohort’s home screen and on the patient timeline.

## Global features
These features appear in every workspace. Build them first; the cohort screens reuse them.

| ID | Feature | Acceptance criteria |
| FR-01 | Landing page and role picker | Landing page with a one-line pitch, three value points and an “Enter demo” button. The role picker shows 8 cards (7 cohorts + Leadership), each with a named persona, photo-free avatar and one-line description. Choosing a card opens that workspace. The choice is saved in localStorage. |
| FR-02 | App shell | Left nav with the cohort’s screens; top bar with global search, Ask Vaidya button, XP bar, level badge, streak flame, notifications bell and a role switcher. A thin banner on every page reads “Prototype · synthetic data · not for clinical use”. Switching role takes under 1 second and keeps each persona’s game progress. |
| FR-03 | Ask Vaidya (cited Q&A) | Opens as a side panel from anywhere and as a full page. Shows 4 suggested questions for the current cohort. Answers stream word by word (about 1.5 s total). Every answer shows source chips (document name, section, page). Clicking a chip opens the PDF viewer at that page with the passage highlighted. Scope filter: Hospital SOPs, NABH, Insurer policies, Formulary, Web sources. For a question with no prepared answer it replies “I couldn’t find this in the hospital’s sources” and never makes one up. “Report a wrong answer” button awards XP (see FR-12). |
| FR-04 | Knowledge hub | Table of all documents: title, type, source (PDF upload, Web crawl, Hospital DB via MCP), owner, version, last updated, used-by cohorts. Detail view shows the PDF and its sections. “Upload PDF” shows a fake ingestion progress: Reading → Splitting into sections → Indexing → Ready (about 4 s), then the document appears in the table. |
| FR-05 | Connected sources | Three cards. Hospital database (via MCP): status Connected, read-only, tables exposed (patients, admissions, beds, claims, pharmacy_stock), last sync time. PDF library: document count and pages. Web crawler: list of crawl jobs (insurer rule pages, IRDAI circulars, CDSCO drug alerts, PM-JAY package list) with status, last run and “changes found”. “Run now” animates a run and adds one change item. |
| FR-06 | AI draft card (shared component) | Every AI output (note, summary, claim, handover, reply) shows a “Draft” tag, its sources, and Approve, Edit and Reject buttons. Edit opens inline editing; changed words show highlighted. Each action writes an audit event and, where earned, an XP event. If approved in under 10 seconds the draft is saved but no XP is given, and a hint says “Take a moment to review: XP is for checked work”. |
| FR-07 | Audit trail | Every record has a History drawer: time, person, action (suggested, edited, approved, rejected), model label (“vaidya-demo-0.1”) and sources used. Leadership has a full log with filters by cohort, action and date. |
| FR-08 | Notifications and celebrations | Toasts for XP earned, mission completed, badge unlocked and level up. Badge unlock shows a short, subtle animation (no sound). Bell lists the last 20 notifications. |
| FR-09 | Global search | Search patients by name or UHID; results open the patient drawer. |
| FR-10 | Patient drawer (shared) | Same patient card in every workspace: name, age, sex, UHID, ABHA number (masked), insurer/TPA or scheme, ward and bed, allergies, active medicines, and a timeline of events from all cohorts (note signed, pre-auth sent, medicine given, discharge planned). This shows the “one source” idea. |


## Gamification engine
One engine serves all cohorts. Rules live in one config file (/data/game-rules.ts) so they can be tuned without touching screens. State is saved per persona in localStorage. A “Reset demo” option in the role switcher clears it.

### FR-11 XP rules

| Action | XP | Condition |
| Approve an AI draft after review | +10 | Review time of 10 s or more; otherwise 0 |
| Edit an AI draft, then approve | +15 | Any edit counts |
| Flag an AI error (wrong fact, wrong code, wrong source) | +25 | Must pick a reason from a list |
| Report a wrong Ask Vaidya answer | +20 | Must pick a reason |
| Finish a training challenge correctly | +30 | First attempt +30, later attempts +10 |
| Complete a daily mission | +50 | Once per mission per day |
| Complete a weekly mission | +150 | Once per mission per week |
| Keep a daily streak | +5 × streak day | Capped at +50 |

No XP for number of patients, speed or volume (BRD safety rule 1). Each XP event is shown as a toast: “+15 XP · Edited and approved discharge summary”.

### FR-12 Levels

| Level | Title | XP needed |
| 1 | Newcomer | 0 |
| 2 | Explorer | 200 |
| 3 | Practitioner | 600 |
| 4 | Champion | 1,500 |
| 5 | Mentor | 3,000 |

Acceptance: the XP bar shows progress to the next level; reaching a level shows a level-up card with what the new title means. Each demo persona starts at a set level (see the persona table under Data model and mock data) so the demo can show a level-up within 2–3 actions.

### FR-13 Missions
Each cohort has 3 daily and 2 weekly missions, shown on its home screen as cards with a progress bar. Examples:

| Cohort | Daily mission | Weekly mission |
| Doctors | Review 5 AI notes with care | Sign every discharge summary within 2 hours of the discharge decision |
| Surgeons | Clear all pre-op gaps on today’s OT list | Zero cases delayed for missing paperwork |
| Nurses | Finish shift handover for all your patients | 100% medicines charted on time |
| Front desk | Register 3 patients by document scan | Answer 90% of messages within 10 minutes (team) |
| Case workers | Clear blockers for 3 discharge-ready patients | All follow-up calls done for last week’s discharges |
| Insurance agents | Get 3 pre-auths to a readiness score of 100 | Zero-query week on new pre-auths (team) |
| Pharmacy store | Resolve all prescription alerts | No expired item left on shelves |


### FR-14 Badges
At least 12 badges, shown in a badge cabinet on the profile page, locked ones greyed with how to earn them. Required: Eagle Eye (flag 3 AI errors), Clean Claim (5 first-pass pre-auth approvals), Handover Hero (7-day handover streak), Protocol Pro (10 cited answers used), Zero Query Week, Discharge by Noon, Safe Dispense (resolve 10 prescription alerts), Arena Ace (all challenges in your cohort), First Draft (approve your first AI draft), Mentor (reach level 5), Streak 7, Knowledge Keeper (upload a document to the hub).

### FR-15 Streaks
A day counts if the persona completes any XP action. The flame icon shows the current streak; missing a day resets it. For the demo, personas start with streaks between 3 and 12 days.

### FR-16 Department league
A weekly league table by department (Cardiology, Orthopaedics, General Medicine, Surgery, Nursing Ward 3B, Front Office, TPA Desk, Pharmacy). Score = average XP per active staff member + team mission bonuses. Individuals are never ranked publicly. The user’s department is highlighted.

### FR-17 Training arena
Short “spot the error” challenges, 5 per cohort, each taking under 1 minute. A challenge shows an AI draft with one planted mistake (for example, a pre-auth with a diagnosis that does not match the case sheet, or a discharge summary missing an allergy). The user taps the wrong part, gets instant feedback with the correct answer and its source, and earns XP. Doubles as onboarding for new staff.

### FR-18 Impact wallet
Each persona’s profile shows “time returned to patient care” (minutes saved this week), calculated from approved drafts using fixed illustrative values in the rules file (for example, an approved discharge summary saves 20 minutes). Labelled “illustrative estimate”.

## Cohort features: doctors, surgeons, nurses
Every cohort home screen has the same top row: greeting, today’s missions, XP and level, streak, and a “Waiting for your review” count. The rest is specific to the cohort.

### Doctors (persona: Dr Ananya Rao, Consultant, General Medicine)

| ID | Feature | Acceptance criteria |
| DOC-01 | Home | Today’s OPD list (12 patients with time, reason, status) and inpatients (6). Cards for notes to sign and discharge summaries waiting. |
| DOC-02 | Pre-visit brief | Opening an OPD patient shows an AI brief: reason for visit, last visit, active problems, medicines, abnormal results, and items read from old scanned reports. Each item links to its source. |
| DOC-03 | Ambient scribe | “Start consult” asks to confirm patient consent, then shows a listening animation and a scripted transcript appearing line by line (English mixed with Hindi). After “End”, a structured note draft appears (complaints, history, examination, assessment, plan, prescription) in an AI draft card (FR-06). The draft flags one conflict on its own, e.g. “Patient says no allergies; record shows penicillin allergy”. |
| DOC-04 | Discharge summary drafter | Inpatients marked “likely discharge today” show “Draft summary”. The draft lists the source for each line (case sheet, lab, medication chart). Tabs show the patient version in English and Kannada. Approving adds a timeline event that the case worker and insurance desk can see. |
| DOC-05 | Ask Vaidya prompts | Suggested questions such as “What is our antibiotic policy for community-acquired pneumonia?” and “Which tests does the insurer need for a cataract pre-auth?” |


### Surgeons (persona: Dr Vikram Shetty, Orthopaedic Surgeon)

| ID | Feature | Acceptance criteria |
| SUR-01 | OT board | Today’s 5 cases, each with a readiness ring built from 6 checks: consent signed, pre-op labs, anaesthesia clearance, pre-auth approved, implant in stock, site marked. Missing checks show in red with a “Send to” action that creates a task for the right cohort (pre-auth → insurance desk, implant → pharmacy). |
| SUR-02 | WHO surgical safety checklist | Three steps (Sign in, Time out, Sign out), pre-filled from the record. The surgeon confirms each item; steps cannot be skipped; completion is logged in the audit trail. |
| SUR-03 | Operation note dictation | Same scribe pattern as DOC-03, producing a structured op note: procedure, findings, implants with batch numbers, blood loss, post-op plan. |
| SUR-04 | Implant and consumables log | Implants in the op note link to the pharmacy stock batch and to the insurance package code. An alert shows if an implant is not covered by the patient’s package. |


### Nurses (persona: Sister Mary Thomas, Ward 3B, 12 patients) · designed tablet-first

| ID | Feature | Acceptance criteria |
| NUR-01 | Ward view | A tile per patient: bed, name, tasks due, medicines due in the next hour, and an early-warning flag from a standard rule-based score on mock vitals (labelled as a rule, not AI). |
| NUR-02 | Voice charting | “Hold to talk” plays a scripted phrase (“Bed 12, BP 130 by 80, pulse 88, paracetamol 650 given”) and turns it into structured entries for the nurse to confirm. |
| NUR-03 | SBAR handover | At shift end, one SBAR draft per patient (Situation, Background, Assessment, Recommendation) built from the shift’s entries. The incoming nurse acknowledges each one; this moves the handover mission. |
| NUR-04 | Medication round | Medicines due listed by time. “Scan” simulates a barcode check; a mismatch (wrong patient or dose) shows a blocking alert. Marking given updates the patient timeline. |


## Cohort features: front desk and case workers

### Front desk (persona: Priya Nair, Front Office Executive)

| ID | Feature | Acceptance criteria |
| FD-01 | Home and queue board | Live queue in three columns (Waiting, With doctor, Done) with waiting times; today’s appointment count; AI inbox stats (handled by AI, waiting for staff). |
| FD-02 | Patient message inbox | WhatsApp-style threads, each tagged “Handled by AI”, “Needs staff” or “Booked”. Opening a thread shows the full chat (some in Kannada with an English translation toggle). Routine questions (timings, fees, report ready, directions) are answered by the agent. Any clinical or urgent message (for example “chest pain”) is tagged Urgent, moved to the top for staff, and gets only the hospital’s pre-approved emergency message; the agent gives no medical advice. |
| FD-03 | Appointment calendar | Slots per doctor for the day; booked, free and reminder-sent states. Booking from a chat thread fills a slot and sends a confirmation message. |
| FD-04 | Registration by document scan | Drag in sample images (synthetic ID card, insurance card, old lab report). Extracted fields appear with a confidence tag and can be edited. “Create patient” assigns a UHID. If a similar patient already exists, a duplicate warning shows both records. |


### Case workers (persona: Rahul Menon, Care Coordinator)

| ID | Feature | Acceptance criteria |
| CW-01 | Discharge readiness board | Kanban columns: Planned, Medically fit, Blocked, Ready, Discharged. Each card lists blockers with the owning cohort and time waiting (summary not signed → doctor; final insurer approval → insurance desk; discharge medicines → pharmacy). “Nudge” creates a task in that cohort’s workspace. Clearing all blockers moves the card to Ready. |
| CW-02 | Scheme eligibility checker | For a selected patient, shows likely eligibility for PM-JAY or a state scheme based on rules from crawled sources, with citations and a list of documents needed. Marked “For guidance; final decision by scheme authority”. |
| CW-03 | Follow-up planner | Recently discharged patients with AI-drafted follow-up messages in their language. Mock replies are sorted into Doing well, Needs a call, and Red flag; red flags create a task for the doctor. |
| CW-04 | Family updates | Draft a daily update for the family from the record (in plain language, no new clinical claims) for the case worker to approve and send. |


## Cohort features: insurance desk and pharmacy store
These two workspaces show LiquidMind’s existing products most clearly. Each AI feature here carries a small label naming the LiquidMind engine behind it.

### Insurance agents (persona: Suresh Kumar, TPA Desk Executive)

| ID | Feature | Acceptance criteria |
| INS-01 | Claims board | Kanban: Pre-auth draft, Sent, Insurer query, Approved, Final bill, Settled, Deducted. Each card shows patient, insurer or TPA (fictional), amount in ₹ and days waiting. Totals per column. |
| INS-02 | Pre-auth builder (TradeGuard engine) | Choosing a patient fills the form from the record. A readiness score (0–100) is built from that insurer’s rules (from its policy PDF and crawled rule pages). Each failed rule shows why and how to fix it, e.g. “HbA1c report missing for diabetes claim → attach from lab” or “Diagnosis on form does not match case sheet”. Fixing an item raises the score live. Sending is allowed at any score; the mission counts only at 100. |
| INS-03 | Insurer query reply | An insurer query email opens with an AI-drafted reply that answers each point and lists the documents attached. Approve sends it (simulated) and moves the card back to Sent. |
| INS-04 | Coding assistant (TariffIQ engine) | From a discharge summary, suggests ICD-10 codes and the package code, each with a reason quoting the summary and a confidence level. The coder accepts or changes each code; changes are logged. |
| INS-05 | Deductions and denials analysis | Charts of deductions by reason, insurer and department over 6 months (illustrative data). Top 3 fixable causes listed. “Draft appeal” creates an appeal draft with evidence for a selected claim. |


### Pharmacy store (persona: Farhan Ali, Chief Pharmacist)

| ID | Feature | Acceptance criteria |
| PH-01 | Prescription queue (Patram engine for reading) | Incoming e-prescriptions and photographed handwritten ones. The AI reads each, maps brands to generics, and flags interactions, out-of-range doses, allergy clashes, duplicate therapy and look-alike names. Flag data comes from a mock dataset labelled “licensed drug database (placeholder)”. The pharmacist resolves each flag: Confirm with doctor (creates a task) or Override with a reason. |
| PH-02 | Stock and expiry | Inventory with stock, reorder level, days of cover and expiry. Alerts for items expiring within 90 days and items likely to run out within 7 days. |
| PH-03 | Procurement and imports desk (TariffIQ, TradeGuard, Dwarpal) | Purchase orders, including imported devices. Each imported line shows a suggested HS code with duty estimate, an import-document check result and a vendor screening status (Clear or Needs review). |
| PH-04 | Recall tracer | Enter a batch number to list every patient who received it (ward, date, dispensed by), with a drafted notice for the doctor and case worker. |


## Extended workspaces: specialties, ICU, diagnostics, dietician, support, operations
Added for the CEO’s second input (BR-16 to BR-20). Persona numbers refer to the Personas tab. Every screen reuses the global features (AI draft card, Ask Vaidya, patient drawer, audit trail) and the game engine.

### Specialty views inside Doctors

| ID | Feature | Acceptance criteria |
| SPEC-01 | Specialty switcher | A switcher in the Doctors workspace header: General Medicine, Cardiology, Pulmonology, Nephrology, Gastroenterology, ENT, Neurology, Orthopaedics. Switching changes the patient list, note templates, Ask Vaidya prompts and adds one specialty widget. Persona name and photo-free avatar change to match (see mock data). |
| SPEC-02 | Cardiology widget | STEMI pathway clock (door-to-balloon) with team alert status; cath lab report draft; implant traceability list (stents, valves) with price-cap check on the bill; heart-failure home follow-up list with flagged patients. |
| SPEC-03 | Pulmonology widget | TB notification queue with forms pre-filled for one-click submission (simulated); PFT report drafts; inhaler adherence list. |
| SPEC-04 | Nephrology widget | Dialysis chair schedule (3 shifts × 8 chairs), missed-session follow-up list, monthly lab trend cards, session claim batch with readiness check. |
| SPEC-05 | Gastroenterology widget | Endoscopy list with bowel-prep check-in status; endoscopy report draft; scope reprocessing log with scan-to-patient trace. |
| SPEC-06 | ENT widget | ENT OPD scribe template; audiogram report draft; implant case document checklist. |
| SPEC-07 | Neurology widget | Stroke code clock (door-to-CT, door-to-needle) with team status; EEG report draft; seizure diary summaries from WhatsApp. |
| SPEC-08 | Orthopaedics widget | Implant size availability check per OT case; implant-to-package match; home exercise adherence list after discharge. |


### ICU / CCU (persona 3)

| ID | Feature | Acceptance criteria |
| ICU-01 | Bed grid | 12 ICU and 6 CCU beds with sparkline vitals (heart rate, BP, SpO2), lines and tubes with day counts, and pending tests. |
| ICU-02 | Round summary | One-click AI draft summary per patient (24-hour trends, events, pending items) in an AI draft card. |
| ICU-03 | Deterioration flags | Rule-plus-AI flags shown with the reason and contributing values. Each flag must be acknowledged or dismissed with a reason. A tile shows this week’s acceptance rate; below 60% it turns amber with the text “Review thresholds with the ICU team” (Ch 6). |


### Post-op recovery inside Surgeons (persona 8)

| ID | Feature | Acceptance criteria |
| POST-01 | Pathway tracker | Per patient, the day-by-day milestones for the procedure (e.g. knee replacement: walking day 1, drain out day 2, stairs day 3). Behind-pathway patients are highlighted with the missed milestone. |
| POST-02 | Home follow-up | Discharged patients’ WhatsApp check-ins (pain score, wound photo placeholder, exercise done), sorted into Doing well, Needs a call, Red flag. |


### Diagnostics (personas 16–19)

| ID | Feature | Acceptance criteria |
| DX-01 | Sample tracker | Ward draw list with tube colour per test and “print labels” (simulated); each sample’s status from collected to resulted; recollection reasons logged. |
| DX-02 | Critical value loop | A critical result starts a call chain (ward nurse → resident → consultant) shown as a timeline until acknowledged. |
| DX-03 | ECG worklist | All ECG requests in one list, ER chest-pain requests on top with a 10-minute timer; tracings attached to the record; device interpretation labelled “device output”. |
| DX-04 | Scan prep and safety | For each MRI or contrast CT booking: pre-filled safety checklist (implants pulled from op notes), kidney function and allergy check, preparation message status. Missing items block the slot with a reason. |
| DX-05 | Radiology reporting | Worklist with ER studies on top; report drafted from a scripted dictation into a structured template; prior reports shown alongside; urgent finding button starts an acknowledgement loop. Any image AI appears only as “partner tool (not active in prototype)”. |


### Dietician (persona 15)

| ID | Feature | Acceptance criteria |
| DIET-01 | Screening list | New admissions with screening due, overdue after 24 hours. |
| DIET-02 | Diet plan drafter | Draft plan from diagnosis, latest labs, allergies and preferences (vegetarian, regional), with the labs that drove each rule shown. Approve sends a kitchen order; a discharge diet sheet in English and Kannada is generated. |


### Support and attenders (personas 4 and 5)

| ID | Feature | Acceptance criteria |
| SUP-01 | Task app | Phone-sized layout. Large buttons, voice request playback, Kannada/Hindi labels. Tasks: transfer to scan, fetch sample, clean bed, equipment fault. Accept, start, done. |
| SUP-02 | Auto tasks | A confirmed discharge creates a bed-cleaning task; a scan slot creates a transfer task 20 minutes before; finishing “bed clean” updates Flow Master. |


### Operations command centre: Flow Master (persona 20)

| ID | Feature | Acceptance criteria |
| FLOW-01 | Bed board | Floor plan of 200 beds by type (general, private, ICU, CCU, HDU, isolation, paediatric, day care), coloured: occupied, discharge expected today, cleaning, ready, held for post-op. Counts per type at the top. |
| FLOW-02 | Queues | ER waiting queue (with triage category) on one side; today’s OT list on the other, each case showing whether its post-op bed is held. |
| FLOW-03 | Allocate | Drag a patient onto a bed. Vaidya highlights the best 3 beds with reasons (type, gender ward, isolation, team). Wrong type shows a warning. Triage order cannot be changed by the game. |
| FLOW-04 | Forecast | 48-hour chart of expected admissions and discharges by bed type, labelled illustrative. |
| FLOW-05 | Scoring and drills | Points per Personas tab Game 2 rules. Drill mode runs “Friday evening surge” (5 minutes, 15 arrivals) and shows a score card at the end. |


### Stores and supply chain: Stock Keeper (persona 21)

| ID | Feature | Acceptance criteria |
| STOCK-01 | Shelf map | Items as tiles by store (central, OT, ICU, dialysis), coloured healthy, low, near expiry, expired. Click a tile for stock, forecast, expiry batches and actions (reorder, transfer, return). |
| STOCK-02 | Implant vault | Heart valves, stents, joints and cochlear implants by unit with serial number, consignment vendor and status: in stock, used in OT, billed, reported to vendor. Unreconciled units are flagged. |
| STOCK-03 | Item master clean-up | Suggested duplicate groups (e.g. five spellings of nitrile gloves size M) with merge and standard unit; each merge earns XP. |
| STOCK-04 | Procurement and imports | Shared with PH-03: purchase orders, HS codes and duty, document check, vendor screening. |
| STOCK-05 | Scoring and drills | Points per Personas tab Game 1 rules, including the rule that no points are given for lower protective-equipment use. Drill mode runs “Monsoon dengue surge”. |


### Missions for the extended workspaces

| Workspace | Daily mission | Weekly mission |
| Specialty views | Sign all specialty reports by end of day | Pathway clock within target (STEMI or stroke) for every case |
| ICU / CCU | Every flag acknowledged or explained | Acceptance rate above 60% |
| Diagnostics | Zero recollections today | Every urgent finding acknowledged within 30 minutes |
| Dietician | Every admission screened within 24 hours | Zero wrong-tray incidents |
| Support and attenders | All transfers on time | Bed turnaround within target all week (team) |
| Operations | Every OT case has its post-op bed held | Right bed first time above target |
| Stores | Clear all red tiles | Full Trace: 100% implant reconciliation |


## Leadership dashboard
The leadership view is what the buyer remembers. It turns the game data and workflow data into one value story. Persona: Dr Meera Iyer, Medical Director. All numbers are illustrative and labelled.

| ID | Feature | Acceptance criteria |
| LEAD-01 | Hospital AI level | A large badge showing the hospital’s level (1–5) on the maturity model, with the 6 dimensions (strategy, data, governance, workforce, technology, culture) as a radar chart and one line on what moves it to the next level. |
| LEAD-02 | Value tiles | Hours returned to patient care this month; claim deductions avoided (₹); average pre-auth turnaround; discharges before noon (%); prescription errors caught. Each tile has a 12-week sparkline and a “how this is calculated” tooltip. |
| LEAD-03 | Adoption by cohort | Weekly active users and AI drafts approved, edited or rejected per cohort. Edited and rejected counts are shown as a good sign (staff are checking). |
| LEAD-04 | Department league | The same league as FR-16, with trend arrows. |
| LEAD-05 | Governance | AI register (each AI feature, its purpose, sources, owner, risk level from the book’s framework), latest flagged AI errors, and a link to the full audit log (FR-07). |
| LEAD-06 | Knowledge and sources | Links to the knowledge hub (FR-04) and connected sources (FR-05), with counts and last update times. |


## Data model and mock data
All data lives in typed TypeScript files under /data. One shared set of patients, staff and documents is used by every workspace, which is how the prototype shows “one source”. Setting: Sunrise Multispeciality Hospital, Bengaluru (fictional, 200 beds). Insurers and TPA are fictional: Orbit Health Insurance, Meridian General Insurance, ClearPath TPA, plus PM-JAY (a real government scheme, named generically).

### Demo personas

| Cohort | Persona | Department | Start level | Start XP | Streak |
| Doctors | Dr Ananya Rao | General Medicine | 2 Explorer | 560 | 6 |
| Surgeons | Dr Vikram Shetty | Orthopaedics | 3 Practitioner | 1,420 | 9 |
| Nurses | Sister Mary Thomas | Nursing, Ward 3B | 3 Practitioner | 980 | 12 |
| Front desk | Priya Nair | Front Office | 2 Explorer | 340 | 4 |
| Case workers | Rahul Menon | Care Coordination | 2 Explorer | 520 | 3 |
| Insurance agents | Suresh Kumar | TPA Desk | 3 Practitioner | 1,180 | 8 |
| Pharmacy store | Farhan Ali | Pharmacy | 4 Champion | 2,900 | 11 |
| Leadership | Dr Meera Iyer | Medical Director | n/a | n/a | n/a |

Start XP is set just below a level threshold for most personas, so a level-up happens early in the demo.
Extended personas (all fictional): Dr Arjun Menon (Cardiology), Dr Kavya Reddy (Pulmonology), Dr Sanjay Gupta (Nephrology), Dr Fatima Sheikh (Gastroenterology), Dr Rohan Joshi (ENT), Dr Lakshmi Narayan (Neurology), Dr Vikram Shetty also covers Orthopaedics; Sister Anita D’Souza (ICU/CCU); Kiran Kumar (Lab and phlebotomy); Deepa Rao (Cardiac diagnostics); Imran Khan (Radiographer); Dr Nandini Bhat (Radiologist); Shruti Patil (Dietician); Manjunath (Attender) and Savitha (Housekeeping); Arvind Prasad (Operations manager); Ramesh Gowda (Stores manager). Each starts at level 2 or 3 with a 2–8 day streak.
Extra mock data for these workspaces: 200 beds with types and status; 18 ICU/CCU patients with 24-hour vitals series; 24 dialysis sessions; 30 lab samples across statuses (3 critical); 10 ECG requests (2 ER chest pain); 8 scan bookings (2 with prep gaps); 6 radiology studies; 12 diet plans; 20 support tasks; 60 store items including 25 implants (8 heart valves, 10 stents, 5 joints, 2 cochlear) and duplicate item names for clean-up; 2 drill scenarios per game.

### Core types
type Cohort = 'doctor' | 'surgeon' | 'nurse' | 'frontdesk' | 'caseworker' | 'insurance' | 'pharmacy' | 'leadership';

interface Persona { id: string; name: string; cohort: Cohort; department: string; level: 1|2|3|4|5; xp: number; streak: number; badges: string[]; }
interface Patient { id: string; uhid: string; name: string; age: number; sex: 'M'|'F'; abhaMasked: string; language: 'en'|'hi'|'kn'|'ta'; payer: { type: 'insurer'|'tpa'|'scheme'|'self'; name: string; policyNo?: string }; ward?: string; bed?: string; allergies: string[]; activeMeds: string[]; timeline: TimelineEvent[]; }
interface TimelineEvent { at: string; cohort: Cohort; actor: string; text: string; refId?: string; }
interface AIDraft { id: string; kind: 'note'|'discharge'|'opnote'|'handover'|'preauth'|'reply'|'coding'|'message'; patientId?: string; content: Record<string, string>; sources: Citation[]; flags: { type: 'conflict'|'missing'|'risk'; text: string }[]; status: 'draft'|'approved'|'edited'|'rejected'; reviewedBy?: string; reviewMs?: number; }
interface Citation { docId: string; title: string; section: string; page: number; quote: string; }
interface KnowledgeDoc { id: string; title: string; type: 'SOP'|'NABH'|'InsurerPolicy'|'Formulary'|'Circular'|'PackageList'; source: 'pdf'|'crawl'|'mcp'; owner: string; version: string; updatedAt: string; usedBy: Cohort[]; pages: { n: number; sections: { heading: string; text: string }[] }[]; }
interface Claim { id: string; patientId: string; payer: string; stage: 'draft'|'sent'|'query'|'approved'|'finalBill'|'settled'|'deducted'; amount: number; daysWaiting: number; readiness: number; ruleChecks: { rule: string; pass: boolean; fix?: string; source: Citation }[]; }
interface Task { id: string; fromCohort: Cohort; toCohort: Cohort; patientId?: string; text: string; status: 'open'|'done'; createdAt: string; }
interface Mission { id: string; cohort: Cohort; period: 'daily'|'weekly'; title: string; target: number; progress: number; xp: number; team?: boolean; }
interface Badge { id: string; name: string; description: string; rule: string; icon: string; }
interface XPEvent { id: string; personaId: string; action: string; xp: number; at: string; refId?: string; }
interface AuditEvent { id: string; at: string; actor: string; cohort: Cohort; action: 'suggested'|'edited'|'approved'|'rejected'|'flagged'; targetId: string; model: string; sources: string[]; }
interface CrawlJob { id: string; name: string; url: string; status: 'ok'|'running'|'failed'; lastRun: string; changesFound: number; }
Also needed: StockItem, Prescription (with flags), Appointment, ChatThread, OTCase (with 6 readiness checks), Challenge (arena item with the planted error and correct answer).

### Mock data volumes

| Data | Volume | Notes |
| Patients | 40 | Indian names, mixed ages; 18 inpatients, 22 OPD; a few with allergies that create conflicts |
| Knowledge documents | 12 | 4 SOPs (antibiotic policy, needle-stick injury, fall prevention, discharge process), 2 NABH-style chapters, 3 insurer policy wordings, 1 formulary, 1 PM-JAY-style package list, 1 circular. All synthetic text written for the demo |
| Prepared Ask Vaidya answers | 4 per cohort (32) | Each with 1–3 citations into the documents above |
| Claims | 15 | Spread across all board stages |
| Prescriptions | 10 | 4 with flags |
| Stock items | 30 | 5 near expiry, 3 low stock, 4 imported devices |
| Chat threads | 12 | 3 in Kannada, 1 urgent |
| OT cases | 5 | 2 with gaps |
| Arena challenges | 5 per cohort (35) | One planted error each |
| Crawl jobs | 6 | One with “changes found” |

Documents are rendered in an HTML page viewer that looks like a PDF (page numbers, highlight on the cited passage). Real PDF files are optional.

## Non-functional requirements

| ID | Area | Requirement |
| NFR-01 | Performance | First page loads in under 2.5 s on a normal laptop connection; screen changes feel instant (under 300 ms) since all data is local |
| NFR-02 | Devices | Works on desktop (1280 px and up) and tablet (768–1024 px); nurse screens designed tablet-first; phone is best-effort |
| NFR-03 | Look and feel | Calm, clinical style: white and soft teal base, one accent colour, clear type. Game elements are tasteful (no cartoons, no sounds). Consistent components from one design system |
| NFR-04 | Accessibility | Keyboard reachable, visible focus, colour contrast WCAG AA, status never shown by colour alone |
| NFR-05 | Realism | Indian context: ₹ formats (₹1,25,000), DD-MMM-YYYY dates, Indian names, NABH and PM-JAY terms, Kannada and Hindi samples |
| NFR-06 | Honesty | “Prototype · synthetic data” banner on every page; all metrics labelled illustrative; no real hospital, insurer or patient names; no claims of clinical accuracy |
| NFR-07 | Reliability | No console errors; every button does something or shows “Coming in the pilot”; no dead links |
| NFR-08 | Demo control | “Reset demo” restores all seed data and game state in one click |
| NFR-09 | Replaceability | Every AI, data and crawl call goes through an adapter interface (see Build plan) so it can be swapped for a real service |
| NFR-10 | Hosting | Deploys on Vercel from the main branch with no environment variables required |


# Build plan: Vaidya prototype for Claude Code
Implementation plan for a Next.js prototype with no real backend, hosted on Vercel.

## How Claude Code should use this doc
Build a front-end-only Next.js prototype called Vaidya, following this tab for how, the FRD tab for what and the BRD tab for why. Export the doc as Markdown and place it in the repo as /docs/spec.md so Claude Code can read all four tabs.
Suggested first prompt for Claude Code:
Read /docs/spec.md fully. Build the Vaidya prototype exactly as specified:
Next.js App Router + TypeScript + Tailwind + shadcn/ui, no backend, all data
mocked in /data behind adapters in /lib/adapters. Work phase by phase from the
Build plan. After each phase, run the app, check every acceptance criterion
for the FR IDs in that phase, fix issues, then commit. Ask me before adding
any library not listed in the tech stack.
Rules for the build:
- Follow the FR IDs. Put the FR ID in a comment at the top of each feature component, so reviews can trace screens to requirements.
- No real network calls, keys or databases. Everything “AI” comes from /data through the adapters.
- Use only fictional names for the hospital, insurers and TPAs, and synthetic patients.
- If something in the spec is unclear, pick the simplest option that meets the acceptance criteria and note it in /docs/decisions.md.

## Tech stack and project structure

| Layer | Choice | Why |
| Framework | Next.js 15, App Router, TypeScript (strict) | Asked for by the CEO; deploys natively on Vercel |
| Styling | Tailwind CSS + shadcn/ui (Radix) | Fast, consistent, accessible components |
| Icons | lucide-react | Clean, matches shadcn |
| Charts | Recharts | Value tiles, sparklines, deductions analysis, radar |
| Animation | Framer Motion | XP toasts, badge unlocks, level-up card |
| State | Zustand with persist (localStorage) | Game state and demo changes survive a refresh; easy reset |
| Kanban drag | dnd-kit | Claims board and discharge board |
| Fonts | Inter (UI), plus Noto Sans Kannada and Devanagari for local-language samples | Correct rendering of Indian scripts |
| Hosting | Vercel | Public demo URL |
| Quality | ESLint, Prettier, Playwright smoke test of the demo script | Catch broken flows before the client sees them |

Folder structure:
/app
  /(marketing)/page.tsx          landing (FR-01)
  /demo/page.tsx                 role picker (FR-01)
  /(app)/layout.tsx              app shell (FR-02)
  /(app)/[cohort]/...            cohort workspaces (see Routes)
  /(app)/ask/page.tsx            Ask Vaidya full page (FR-03)
  /(app)/knowledge/...           knowledge hub, document viewer (FR-04)
  /(app)/sources/page.tsx        connected sources (FR-05)
  /(app)/arena/page.tsx          training arena (FR-17)
  /(app)/profile/page.tsx        level, badges, impact wallet (FR-12, 14, 18)
  /(app)/league/page.tsx         department league (FR-16)
/components
  /shell  /ai  /game  /patient  /charts  /ui (shadcn)
/lib
  /adapters   knowledge.ts  data.ts  crawl.ts  ai.ts   (interfaces + mock impls)
  /game       engine.ts  rules.ts                      (XP, levels, missions, badges)
  /store      persona.ts  game.ts  demo.ts             (Zustand stores)
/data
  personas.ts patients.ts docs/*.ts answers.ts claims.ts prescriptions.ts
  stock.ts threads.ts ot.ts challenges.ts crawl.ts game-rules.ts
/docs
  spec.md  decisions.md

## Routes and pages

| Route | Page | FR IDs |
| / | Landing | FR-01 |
| /demo | Role picker | FR-01 |
| /doctor | Doctor home | DOC-01 |
| /doctor/patient/[id] | Pre-visit brief and scribe | DOC-02, DOC-03 |
| /doctor/discharge/[id] | Discharge summary drafter | DOC-04 |
| /surgeon | OT board | SUR-01 |
| /surgeon/case/[id] | Checklist, op note, implant log | SUR-02, SUR-03, SUR-04 |
| /nurse | Ward view | NUR-01 |
| /nurse/chart/[id] | Voice charting | NUR-02 |
| /nurse/handover | SBAR handover | NUR-03 |
| /nurse/meds | Medication round | NUR-04 |
| /frontdesk | Queue board | FD-01 |
| /frontdesk/inbox | Patient message inbox | FD-02 |
| /frontdesk/calendar | Appointments | FD-03 |
| /frontdesk/register | Registration by scan | FD-04 |
| /caseworker | Discharge readiness board | CW-01 |
| /caseworker/schemes | Scheme eligibility | CW-02 |
| /caseworker/followups | Follow-up planner and family updates | CW-03, CW-04 |
| /insurance | Claims board | INS-01 |
| /insurance/preauth/[id] | Pre-auth builder | INS-02 |
| /insurance/query/[id] | Insurer query reply | INS-03 |
| /insurance/coding/[id] | Coding assistant | INS-04 |
| /insurance/insights | Deductions analysis | INS-05 |
| /pharmacy | Prescription queue | PH-01 |
| /pharmacy/stock | Stock and expiry | PH-02 |
| /pharmacy/procurement | Procurement and imports | PH-03 |
| /pharmacy/recall | Recall tracer | PH-04 |
| /leadership | Leadership dashboard | LEAD-01 to LEAD-06 |
| /leadership/audit | Full audit log | FR-07 |
| /ask | Ask Vaidya | FR-03 |
| /knowledge, /knowledge/[docId] | Knowledge hub and viewer | FR-04 |
| /sources | Connected sources | FR-05 |
| /arena | Training arena | FR-17 |
| /profile | Level, badges, impact wallet | FR-12, FR-14, FR-18 |
| /league | Department league | FR-16 |

A persona can open shared pages (/ask, /knowledge, /arena, /profile, /league) from any workspace; other cohorts’ routes redirect to the persona’s own home. The Leadership persona can open every route, so the presenter can jump anywhere.
Routes for the extended workspaces:

| Route | Page | FR IDs |
| /doctor?specialty=cardiology (and the other 6) | Specialty views | SPEC-01 to SPEC-08 |
| /icu | ICU / CCU bed grid, round summaries, flags | ICU-01 to ICU-03 |
| /surgeon/recovery | Post-op pathway tracker and home follow-up | POST-01, POST-02 |
| /diagnostics/lab | Sample tracker and critical values | DX-01, DX-02 |
| /diagnostics/ecg | ECG worklist | DX-03 |
| /diagnostics/imaging | Scan prep and safety; radiology reporting | DX-04, DX-05 |
| /dietician | Screening list and diet plan drafter | DIET-01, DIET-02 |
| /support | Task app (phone layout) | SUP-01, SUP-02 |
| /operations | Flow Master bed board, queues, forecast, drills | FLOW-01 to FLOW-05 |
| /stores | Stock Keeper shelf map, implant vault, clean-up, drills | STOCK-01 to STOCK-05 |


## Mock service layer: RAG, MCP and crawl adapters
The screens never read /data directly. They call four adapters. Each has an interface and a mock implementation now; a real implementation replaces the mock later with no screen changes. This is how the prototype “has” RAG, MCP and crawling without a backend.
// /lib/adapters/knowledge.ts  — RAG over PDFs (FR-03, FR-04)
export interface KnowledgeAdapter {
  ask(question: string, opts: { cohort: Cohort; scope?: KnowledgeDoc['type'][] }): AsyncIterable<{ token?: string; citations?: Citation[]; notFound?: boolean }>;
  listDocs(filter?: Partial<Pick<KnowledgeDoc, 'type' | 'source'>>): Promise<KnowledgeDoc[]>;
  getDoc(id: string): Promise<KnowledgeDoc>;
  ingest(file: File): AsyncIterable<{ stage: 'reading' | 'splitting' | 'indexing' | 'ready'; docId?: string }>;
}

// /lib/adapters/data.ts  — hospital database, later via an MCP server (FR-05, FR-10)
export interface DataAdapter {
  source: { kind: 'mock' | 'mcp'; label: string; tables: string[]; lastSync: string };
  patients(q?: string): Promise<Patient[]>;
  patient(id: string): Promise<Patient>;
  claims(): Promise<Claim[]>;  stock(): Promise<StockItem[]>;  otCases(date: string): Promise<OTCase[]>;
  addTimelineEvent(patientId: string, e: TimelineEvent): Promise<void>;
  createTask(t: Omit<Task, 'id' | 'createdAt'>): Promise<Task>;
}

// /lib/adapters/crawl.ts  — web crawler (FR-05)
export interface CrawlAdapter {
  jobs(): Promise<CrawlJob[]>;
  runNow(jobId: string): AsyncIterable<{ status: CrawlJob['status']; changesFound?: number }>;
}

// /lib/adapters/ai.ts  — drafts, extraction, checks (all cohort AI features)
export interface AIAdapter {
  draft(kind: AIDraft['kind'], input: { patientId?: string; transcriptId?: string; claimId?: string }): AsyncIterable<Partial<AIDraft>>;
  extract(imageId: string): Promise<{ fields: { name: string; value: string; confidence: 'high' | 'medium' | 'low' }[] }>;
  checkPreauth(claimId: string): Promise<Claim['ruleChecks']>;
  checkPrescription(rxId: string): Promise<Prescription['flags']>;
  suggestCodes(draftId: string): Promise<{ code: string; system: 'ICD-10' | 'Package'; reason: string; confidence: number }[]>;
}
Mock behaviour rules:
- Streaming: emit prepared text in small chunks every 20–40 ms so it feels like a live model.
- Matching: ask() matches the question against prepared answers by keywords; no match returns notFound.
- Latency: add 300–900 ms of random delay to every call (seeded, so the demo is repeatable).
- Writes (approve, task, timeline event) update the Zustand store so every workspace sees the change. This is the visible proof of “one source”.
- The Connected sources page reads DataAdapter.source, which in the mock says kind: 'mock' but is labelled “Hospital HIS via MCP (demo)”.

## Build phases
Seven phases (0 to 6), each ending with a working, deployable app. Do them in order; each phase lists the FR IDs it must pass. The two showcase workspaces (Insurance and Doctors) come first among cohorts, so a demo is possible after Phase 3 if time is short.

### Phase 0: Scaffold and deploy
- ☐ Create the Next.js app with TypeScript, Tailwind, shadcn/ui, ESLint, Prettier
- ☐ Set theme tokens (NFR-03), fonts including Kannada and Devanagari
- ☐ Deploy an empty shell to Vercel and confirm the public URL works (NFR-10)

### Phase 1: Data, adapters and game engine
- ☐ Write all types and seed data in /data (FRD: Data model and mock data)
- ☐ Build the four adapters with mock implementations and streaming helper
- ☐ Build the Zustand stores with persist and “Reset demo” (NFR-08)
- ☐ Build the game engine: XP rules, levels, missions, badges, streaks, with unit tests for the 10-second review rule (FR-11 to FR-15)

### Phase 2: Shell and shared features
- ☐ Landing page and role picker (FR-01)
- ☐ App shell with XP bar, streak, role switcher, banner (FR-02)
- ☐ AI draft card, patient drawer, notifications and celebrations (FR-06, FR-08, FR-10)
- ☐ Ask Vaidya panel and page, document viewer with highlighted citations (FR-03)
- ☐ Knowledge hub, connected sources, audit trail (FR-04, FR-05, FR-07)

### Phase 3: Showcase workspaces
- ☐ Insurance desk: INS-01 to INS-05
- ☐ Doctors: DOC-01 to DOC-05
- ☐ Cross-cohort link: approving a discharge summary appears on the insurance card and patient timeline

### Phase 4: Remaining workspaces
- ☐ Pharmacy store: PH-01 to PH-04
- ☐ Nurses (tablet-first): NUR-01 to NUR-04
- ☐ Surgeons: SUR-01 to SUR-04 (“Send to” tasks land in insurance and pharmacy)
- ☐ Case workers: CW-01 to CW-04 (“Nudge” tasks land in doctor, insurance and pharmacy)
- ☐ Front desk: FD-01 to FD-04

### Phase 4b: Extended workspaces
- ☐ Specialty switcher and 7 specialty widgets (SPEC-01 to SPEC-08)
- ☐ ICU / CCU and post-op recovery (ICU-01 to ICU-03, POST-01, POST-02)
- ☐ Diagnostics: lab, ECG, imaging (DX-01 to DX-05)
- ☐ Dietician and support task app (DIET-01, DIET-02, SUP-01, SUP-02)
- ☐ Flow Master with drag-and-drop, scoring and the surge drill (FLOW-01 to FLOW-05)
- ☐ Stock Keeper with implant vault, clean-up and the dengue drill (STOCK-01 to STOCK-05)
- ☐ Cross-links: discharge → cleaning task → bed ready on Flow Master; OT implant scan → vault status → insurance claim

### Phase 5: Game surfaces and leadership
- ☐ Missions on every home screen; training arena with 35 challenges (FR-13, FR-17)
- ☐ Profile with badge cabinet and impact wallet; department league (FR-14, FR-16, FR-18)
- ☐ Leadership dashboard: LEAD-01 to LEAD-06

### Phase 6: Polish and demo-proofing
- ☐ Walk through the demo script below end to end on laptop and tablet
- ☐ Playwright smoke test that follows the demo script
- ☐ Accessibility pass (NFR-04), no console errors (NFR-07), honesty labels (NFR-06)
- ☐ Final Vercel deploy and “Reset demo” check

## 10-minute client demo script
The build must make this script work exactly, every time. Start with “Reset demo”.
- Landing and role picker (0:30). “One AI co-pilot for every team in your hospital, on one source of truth.” Show the 8 role cards.
- Insurance desk (2:00). Open a pre-auth at readiness 70. Show the two failed rules with their policy citations. Attach the missing report and fix the diagnosis mismatch; the score climbs to 100. Send. XP toast, mission completes, Clean Claim badge unlocks. Point out: “This is our TradeGuard engine, already used in trade.”
- Doctor (2:00). Start the ambient scribe, watch the transcript, get the note draft. Show the allergy conflict the AI flagged. Edit and approve (+15 XP, more than a plain approve). Draft a discharge summary; show the Kannada patient version.
- One source (0:45). Switch to the case worker. The same patient’s discharge card has moved forward because the summary is signed. Open the patient drawer timeline showing doctor and insurance events.
- Nurse on a tablet view (1:00). Voice charting, then the SBAR handover.
- Pharmacy (1:00). A prescription flagged for an interaction; resolve with “Confirm with doctor”. Show the imports desk with HS code and vendor screening.
- Ask Vaidya (0:45). Ask the needle-stick injury question; open the cited SOP page. Ask something not in the hub; it says it cannot find it.
- Training arena (0:30). Spot the planted error in a pre-auth; earn XP.
- Leadership (1:00). Hospital AI level, value tiles, adoption, department league, governance register and audit log. Close: “Every draft is checked by a person, every answer has a source, and the game rewards checking, not speed.”
- Connected sources (0:30). PDFs, crawler and the hospital database via MCP. “In the pilot, these connect to your systems.”
Extended demo (add 8 minutes when the audience includes specialists or operations):
- Specialty switch (2:00). Cardiology: the STEMI clock and stent traceability. Neurology: the stroke clock.
- Stock Keeper (2:00). Clear a red tile, reconcile a heart valve used in OT, merge duplicate glove items. Point out that no points are given for using fewer gloves.
- Flow Master (2:00). Place an ER patient in the suggested bed; show the ICU bed held for a cardiac surgery; run 1 minute of the surge drill.
- Diagnostics (1:00). ER chest-pain ECG on top of the worklist with its timer; a critical lab value call chain.
- ICU (1:00). A deterioration flag with its reasons and the acceptance-rate tile.

## Definition of done
The prototype is ready to show when all of these are true:
- ☐ Every FR, cohort and NFR ID in the FRD passes its acceptance criteria
- ☐ The demo script runs end to end in 10 minutes with no errors, after “Reset demo”
- ☐ Seed data is set so the script’s moments happen on cue: the insurance persona has 4 first-pass approvals (the 5th unlocks Clean Claim), and the doctor persona is within 40 XP of level 3
- ☐ The 5 BRD gamification safety rules hold: no XP for speed or volume, no XP for approvals under 10 seconds, team-only leagues, no game on clinical decisions, a source and sign-off on every AI output
- ☐ Every AI answer or draft shows sources; unknown questions return “not found”
- ☐ Banner and “illustrative” labels present; no real hospital, insurer or patient names
- ☐ Works on Chrome and Safari, laptop and iPad sizes
- ☐ Public Vercel URL shared, with the commit hash noted in /docs/decisions.md

## Target architecture after the prototype
This is where the product goes after a client signs a pilot. It is not built now; in the prototype every service below the web app is a mock adapter. The adapters in this plan are designed so each mock can be replaced by the real service shown here.
[IMAGE]
PDFs and crawled pages feed one knowledge hub; the hospital database stays where it is and is read through an MCP server. All four services log to the audit trail, and Claude runs on AWS Bedrock in line with LiquidMind’s current stack. On-premise deployment of the services is an option for hospitals that will not send data out.
