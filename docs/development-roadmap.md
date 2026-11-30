# Basketball AI — Development Roadmap

**Version 0.1 | 30 November 2026 | Proposed schedule, subject to supervisor feedback**

## 1. Milestones

| Period | Proposed work | Exit criteria |
|---|---|---|
| 30 Nov–15 Dec 2026 | Scope, proposal, related-work review, initial footage and feasibility experiments | Proposal submitted; research questions and baseline tests defined |
| 16 Dec–15 Jan 2027 | Detection/tracking experiments, minimal agent prototype, architecture and evaluation design | Project/product document submitted; prototype evidence as agreed with supervisor |
| Late Jan–Mar 2027 | MVP implementation: half-court detection, tracking, shots and clips | End-to-end recorded-game demonstration and baseline evaluation |
| Apr–15 May 2027 | Target product: agent collaboration, analytics, personal profiles and conversational clip retrieval | Integrated demonstration, measured results and presentation draft |
| 16–28 May 2027 | External evaluation | English presentation and demonstration; all members participate |
| Jun–Jul 2027 | Improve reliability and target-product features; evaluate stretch goals | Updated experiments, documented limitations and technology classification by 12 July |
| Aug 2027 | Final testing, documentation, exhibition preparation | Project site updated before 31 August; final demo and poster ready |
| 1–7 Sep 2027 | AI usage report and exhibition | AI survey/report on 1 September; exhibition on 7 September |

Academic deadlines come from the general workshop guidelines and may be adjusted by the supervisor. The project track selection date listed there is 23 January 2027. Internal milestones above are proposals rather than agreed commitments.

## 2. Immediate Backlog — Before Proposal Submission

- [ ] Review scope and open decisions with supervisor on 1 December.
- [ ] Confirm proposal template, expected prototype and submission deadlines.
- [ ] Research existing basketball analysis products and relevant technical approaches; document sources and comparisons.
- [ ] Obtain consent and record a short representative half-court video with a fixed smartphone.
- [ ] Manually annotate a small set of players, shot attempts, outcomes and timestamps.
- [ ] Evaluate candidate pretrained player/ball detectors and tracking approaches on the sample.
- [ ] Record failure cases, runtime and initial feasibility findings.
- [ ] Draft a minimal agent workflow for event verification and clip retrieval.
- [ ] Discuss compute access, cloud budget, model strategy and team ownership.
- [ ] Revise and submit the English proposal by the applicable deadline.

## 3. Phase 1 — MVP

**Goal:** Produce a working end-to-end system for recorded half-court games.

- Define capture conditions and video upload workflow.
- Detect players, ball and hoop where visible.
- Track players and investigate identity continuity.
- Detect shot attempts, made shots and misses; measure attribution separately.
- Store timestamped events and generate basic highlight clips.
- Prototype a coordinator/event/highlight agent workflow with explicit uncertainty handling.
- Compare output with manually annotated footage.

**Exit criteria:** A representative recorded game can be processed and produce verifiable shot events and corresponding clips. Baseline metrics, known failure cases and supported conditions are documented. Quantitative thresholds will be agreed after the baseline experiment.

## 4. Phase 2 — Target Product

**Goal:** Extend the MVP into a personalized basketball experience.

- Implement and integrate the five proposed agents and shared event storage.
- Prioritize additional event types according to observed feasibility.
- Generate personal statistics and game summaries.
- Support guest participation and optional registered profiles with game history.
- Enable natural-language requests for specific events and clips across games.
- Provide mobile capture/review and complementary web review/assistant workflows.
- Evaluate agent task success against a simpler baseline.
- Conduct repeated field experiments and incorporate user feedback.

**Exit criteria:** A user can retrieve grounded personal results and generate relevant clips through a conversational request. The team can demonstrate agent collaboration and report performance on held-out footage.

## 5. Phase 3 — Stretch Goals

Explore only after the core system is sufficiently reliable:

- Full-court capture and competitive player identification using jersey numbers and appearance.
- Real-time analysis and score/event updates.
- Smartwatch notifications for pickup games.
- Referee gesture recognition in competitive games.
- Advanced event recognition, distance traveled and shot charts.

Each feature requires a feasibility check, estimated cost and explicit acceptance criteria before implementation. Unsuccessful experiments are documented rather than represented as supported features.

## 6. Experiment Protocol

For each field experiment, record the date, game mode, capture conditions, camera position, device settings, consent status, model/system version, annotated ground truth, predicted events, metrics, failure cases and follow-up actions. Store sensitive footage outside the public repository with controlled access. Keep training/development games separate from held-out evaluation games.

## 7. Team and Working Practices

All three members currently collaborate on research and development. Individual component owners are TBD. Assign ownership after feasibility work while ensuring equal contributions. Suggested future workstreams are computer vision, autonomous agents, and application/cloud infrastructure; this is not an assignment of people.

Use GitHub for English documentation, source code, issues and identifiable contributions. Maintain a dated record of supervisor meetings and decisions. Track AI tools used in development and within the product for the final workshop report.

## 8. Open Decisions

| Decision | Status |
|---|---|
| Model training versus pretrained models | Hybrid preferred; undecided |
| Cloud provider and compute budget | AWS candidate; undecided |
| Agent orchestration and tool interfaces | Research pending |
| Pickup player identification method | Experiment pending |
| Evaluation thresholds | Baseline pending |
| Individual responsibilities | Not yet assigned |
| Related-work comparison and licenses | Research pending |
| Proposal template and prototype expectations | Supervisor discussion pending |

Review this roadmap after each supervisor meeting. Update milestones when evidence, constraints or supervisor feedback changes the scope.
