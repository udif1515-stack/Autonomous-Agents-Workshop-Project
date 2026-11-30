# Basketball AI — Project Proposal

**Autonomous Agents Workshop | Academic Year 2026–2027**  
**Version 0.1 | 30 November 2026 | Draft for supervisor discussion**  
**Team:** Three computer science students

## 1. Project Overview

Basketball AI is a proposed multi-agent platform that combines automated highlight generation, player performance analysis and intelligent game assistance. Its ultimate goal is to enhance the basketball experience through accessible technology. A single smartphone camera will capture footage, while the system will extract basketball events, generate personalized clips and provide useful performance insights without requiring professional camera installations.

Development will begin with recorded half-court games. Full-court games and real-time assistance are longer-term goals subject to feasibility.

## 2. Problem Statement

Recreational basketball players, lower-league teams and individual athletes may lack access to dedicated recording and analysis equipment. Even when footage is available, manually finding individual plays, compiling highlights and calculating statistics requires effort. Coaches likewise need convenient ways to review specific actions and assess performance. The project seeks to make these capabilities accessible while improving the enjoyment of basketball itself.

## 3. Target Audiences and Objectives

All four audiences are primary target groups, without a fixed ranking:

| Audience | Intended value |
|---|---|
| Recreational basketball players | Enhance pickup games and easily retrieve personal highlights. |
| Lower-league teams | Access game footage, statistics and player analysis. |
| Coaches | Review actions and support training decisions. |
| Individual athletes | Track progress and learn from recorded performance. |

The overarching objective is **Enhancing the Basketball Experience**. Supporting objectives are improving performance, generating personalized highlights and making advanced analysis accessible with minimal equipment.

## 4. Operating Environment

The intended platform supports both indoor and outdoor environments and both half-court and full-court games. The initial implementation focuses on half-court games. A single smartphone will be positioned at a suitable fixed location. The system should recognize the limitations of camera coverage, lighting, occlusion and out-of-frame activity.

Two operating modes are planned:

- **Pickup Mode:** informal games with configurable scoring rules and flexible clothing.
- **Competitive Mode:** organized games with team uniforms, jersey numbers and official game signals.

Post-game processing will be developed first; real-time assistance is a stretch goal.

## 5. Player Identification and Tracking

For pickup games, the team will explore manual player association at the beginning of a game, visual appearance-based identification and facial recognition, subject to feasibility and informed consent. Experiments will determine which method or combination works best.

For organized games, identification will rely exclusively on jersey numbers and visual characteristics, without manual pre-game association or facial recognition.

Both modes require persistent player tracking. Detection locates players in frames, whereas tracking maintains their identities over time. Occlusion, similar clothing and players leaving the frame are important challenges. Uncertain identities should be flagged rather than silently assigned.

## 6. Desired Game Events and Analytics

The following inventory describes the desired product vision, not guaranteed implementation commitments.

| Capability | Pickup Mode | Competitive Mode |
|---|---|---|
| Shot attempts, made shots, misses | Yes | Yes |
| Scoring categories and shot locations | Configurable scoring | Official scoring |
| Dunks | Yes | Yes |
| Free throws | Not planned | Yes |
| Passes, assists, rebounds | Yes | Yes |
| Steals, blocks, turnovers, dribbling | Yes | Yes |
| Score, out-of-bounds, game start/end | Where observable | Yes |
| Fouls through referee signals | Not planned | Exploratory |
| Substitutions | Not planned | Exploratory |
| Distance traveled and shot charts | Exploratory | Exploratory |
| Notable plays and personalized clips | Yes | Yes |

Scoring rules may differ between pickup and competitive games. Physical shot location should be separated from the applicable scoring convention. Distance measurements require court calibration. In organized games, the system may explore recognition of referee gestures instead of independently adjudicating fouls.

## 7. User Experience and Platforms

A proposed user flow consists of creating a game, selecting rules and mode, positioning the phone, associating players where appropriate, recording footage, uploading it for processing, and reviewing the resulting summaries and clips. Camera placement guidance is a proposed design feature.

Personal accounts are optional. Guest players can participate and access game-related results. Registered users can maintain historical games, cumulative statistics, personal highlight libraries and long-term performance tracking. Guest access and account-linking mechanisms remain open design decisions.

| Platform | Role |
|---|---|
| Mobile | Primary platform for recording, game setup, profiles, statistics, clips and assistant. |
| Web | Complementary platform for viewing footage, analyzing data and interacting with the assistant. |
| Smartwatch | Stretch goal for convenient live updates, primarily during pickup games. |

### Personal AI Assistant

Registered users will have a conversational assistant integrated into their personal profiles. Example requests include:

- Create highlights containing only my blocks from the last game.
- Show all my three-point shots from the previous two games.
- Compare my shooting performance across recent games.
- Show my most effective shooting locations.

The assistant will retrieve relevant game data and footage, delegate work to specialized agents and generate personalized results. Responses must be grounded in available evidence and communicate uncertainty or missing information.

## 8. Proposed Multi-Agent Architecture

The supervisor expressed a preference for multiple specialized agents and left implementation choices open. The proposed architecture consists of five agents and a shared computer vision engine.

| Component | Responsibility |
|---|---|
| Computer Vision Engine | Extract visual observations of players, ball and court; support detection and tracking. |
| Coordinator Agent | Interpret requests, plan tasks, coordinate agents and resolve conflicting information. |
| Event Detection Agent | Infer events, assess confidence and request additional analysis when necessary. |
| Performance Analytics Agent | Calculate grounded statistics, compare games and generate insights. |
| Highlight Generation Agent | Retrieve relevant events and footage, select clip boundaries and assemble personalized videos. |
| Game Assistant Agent | Manage game-related information and decide when to deliver relevant updates. |

```mermaid
flowchart TD
    V[Smartphone footage] --> CV[Computer Vision Engine]
    CV --> C[Coordinator Agent]
    U[User request] --> C
    C <--> E[Event Detection Agent]
    C <--> A[Performance Analytics Agent]
    C <--> H[Highlight Generation Agent]
    C <--> G[Game Assistant Agent]
    E --> D[(Game and event data)]
    D --> A
    D --> H
    A --> R[User results]
    H --> R
    G --> R
```

Agents should demonstrate meaningful goal-directed decisions and tool use rather than simply being renamed deterministic modules. For example, when an event is ambiguous, the event agent may request reprocessing of a clip. The coordinator can decide whether additional analysis is worthwhile. The highlight agent can assemble a video based on a natural-language request spanning multiple games.

A proposed shared event representation includes game ID, timestamps, event type, player/team association, confidence and supporting footage references. The precise communication mechanisms, tools, memory and event schema remain to be designed.

## 9. Cloud Infrastructure and Model Strategy

The preferred architecture uses the smartphone primarily for recording and user interaction, with computationally intensive video processing performed in the cloud. AWS is a candidate provider, not a final selection. Potential infrastructure includes object storage, GPU-capable compute, asynchronous job queues, databases and APIs. Early experiments can run locally.

The preferred but undecided model strategy is hybrid: start with pretrained models, evaluate their performance in real basketball conditions and consider fine-tuning or custom training using collected footage. Model choices, licenses, resource requirements, costs and processing latency must be investigated before commitments are made.

## 10. Related Work and Research Plan

A structured market and technical review is planned. No completed competitive analysis is claimed in this draft. The review will examine basketball analysis and highlight products, player and ball detection, tracking, temporal event recognition, jersey recognition, court calibration and multi-agent orchestration.

Comparison criteria will include camera requirements, pickup-game support, personalized event retrieval, statistics, real-time capabilities, accessibility and cost. Research will also examine dataset availability, permissions and compute requirements.

## 11. Development Priorities

| Phase | Scope |
|---|---|
| MVP | Recorded half-court games, player detection and tracking, shot attempts and outcomes, basic highlights. |
| Target Product | Collaborative agents, additional events, individual analytics, optional accounts and history, conversational personalized highlights and web access. |
| Stretch Goals | Full-court support, real-time analysis, smartwatch integration, referee signals and advanced analytics. |

A minimal agent workflow should be prototyped early to investigate the workshop's core theme alongside computer vision. Progression depends on feasibility, measured quality, supervisor feedback and available resources. See [Development Roadmap](development-roadmap.md).

## 12. Evaluation and Field Experiments

The team will record real basketball games with participant consent, annotate relevant events manually, compare system results with ground truth and collect user feedback. Results will guide improvement of models and agents, including tools, prompts or decision policies. Automatic online learning is not assumed.

| Evaluation area | Proposed measurement |
|---|---|
| Event detection | Precision, recall and F1 for defined event types, using timestamp matching. |
| Tracking | Identity switches, continuity and appropriate tracking metrics. |
| Event attribution | Correct player/team assignment, with unmatched events reported. |
| Highlights | Relevant events included, omissions, irrelevant clips and clip boundary quality. |
| Agent performance | Task completion, grounded results, uncertainty handling and comparison with a simpler baseline. |
| Processing | Processing time relative to footage duration, upload time and resource cost. |
| User experience | Feedback on usefulness, convenience and enhancement of the basketball experience. |

Numeric targets will be defined after baseline experiments. Development/training and evaluation data should be separated by game to avoid leakage. Performance should be evaluated under varied realistic recording conditions.

## 13. Risks, Privacy and Limitations

Single-camera coverage, occlusion, motion blur, small ball size and variable lighting may prevent reliable inference. Full-court processing and live assistance may exceed available resources. Cloud storage, upload bandwidth and compute costs must be evaluated. Participant footage, identities and any biometric data require consent, access restrictions and retention/deletion policies. Raw identifiable footage, credentials and personal datasets must not be committed to the public repository.

Mitigation includes incremental development, controlled field experiments, uncertainty reporting, restricted data access and regular scope reviews.

## 14. Team Structure and Management

Three computer science students are currently collaborating across research, planning and feasibility tasks. Individual responsibilities have not yet been assigned. Ownership will be defined later according to technical requirements, strengths and preferences, while ensuring equal contribution and shared understanding.

GitHub will host source code and English documentation. Meeting summaries, decisions, experiments and AI-tool usage should be documented throughout the year. Each member should contribute identifiable technical work and participate in the final presentation.

## 15. Academic Milestones and Open Decisions

The general workshop guidelines specify a 5–10 page English proposal by 15 December 2026 and a 10–30 page product/project document by 15 January 2027, subject to supervisor instructions. External evaluation is planned for 16–28 May 2027, and the final exhibition is scheduled for 7 September 2027.

Questions for the supervisor on 1 December 2026:

1. Is the proposed MVP, target product and stretch-goal division appropriate?
2. What level of agent autonomy and evaluation is expected?
3. Is the hybrid pretrained/fine-tuned model strategy appropriate?
4. Are GPU resources, cloud credits or API budgets available?
5. Is there a specific proposal template or revised deadline?
6. What prototype maturity is expected by January?
7. When must individual responsibilities be finalized?

This is an initial discussion draft, not an approved specification or a report of completed development. Research findings, numeric targets, technology selections, budget and component ownership remain open.
