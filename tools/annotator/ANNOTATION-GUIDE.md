# First local annotation and baseline evaluation protocol

Version 1.0 — prepared 12 December 2026 for issue #14.

**Preparation status:** the guide and fictional example are ready for a team rehearsal.
No authorized 60–90 second real clip has been annotated or reviewed for this guide.
No detector/model baseline has been run or measured here. Human annotation, independent
review and real-clip demo remain outstanding until the team performs them. Synthetic
numbers below are arithmetic examples, not observed project performance.

This protocol uses the existing offline [annotator](index.html), [schema](SCHEMA.md),
[test page](tests.html) and [manual smoke checklist](SMOKE-CHECKLIST.md). Human annotations
are reference labels with uncertainty, not independently verified truth.

## 1. Prepare an authorized local 60–90 second clip

1. A team member confirms permission/consent and retention/access arrangements before
   using footage. Choose an already authorized 60–90 second recorded basketball clip
   with observable hoop and shot releases; do not download or invent real footage.
   If none is available, stop the real-data exercise and use synthetic checks only.
2. Keep footage in ignored private-videos/ outside public Git content. Keep annotation
   exports, local ID mapping and review notes in ignored annotations/. Never commit
   real footage, generated real annotations, names, private paths or credentials.
3. Record privately: clip label, duration, capture conditions, permission status,
   original-video offset if known, tool commit, annotator/reviewer local IDs, date,
   browser/codec and whether this is development or held-out evaluation footage.
   Do not guess missing offsets or consent.
4. Use a non-sensitive reusable clip ID, such as practice-clip-01. Give each visible
   player an opaque label such as local-player-1. Both annotators use the same roster
   mapping established locally; it is not face recognition or proof of identity.
   Appearance alone is insufficient if identity continuity is uncertain.
5. All times are seconds relative to the selected clip's first frame (time zero).
   Predictions and reference must use this same timeline and clip. If original-video
   timestamps are converted, record the offset and conversion before matching.

## 2. What is one shot attempt?

Count a deliberate goal-directed ball release toward the basket: jump shots, layups,
free throws present in the clip, put-backs and controlled dunks. A deliberate released
tip toward the hoop is a separate attempt. A rebound followed by another deliberate
release is a new event, even when contextual windows overlap.

Do not count ordinary passes, rebounds, fakes, dribbles, warm-up actions outside the
predeclared game interval, or a blocked gather where the shooter never releases the
ball. A shot blocked after release is still an attempt. Do not infer points, fouls,
official scoring decisions or shooter identity from this schema.

Review the whole action at normal speed and paused/seeked views. If it is unclear
whether a release was a shot or a pass, put the candidate in private review notes and
resolve it before freezing the reference. Do not silently fabricate an event or pretend
it is an independently verified negative example.

## 3. Timestamp and label rules

| Field | Repeatable annotation rule |
| --- | --- |
| start_time | Earliest observable deliberate shooting motion in the continuous attempt, including its immediate gather. If that motion began before the clip but release is visible, clamp start to 0 and mark left-truncated context in private notes. |
| release_time | First observable instant/frame when the ball is no longer controlled by the shooter's hand(s) on the shot. For a controlled dunk, use loss of hand control; the ball can cross the hoop before that instant. Record timing uncertainty in review notes. |
| end_time | First observable time at which made/missed is resolved, plus 0.5 seconds of context, clamped to clip duration and never earlier than release. If outcome remains unknown after reviewing the clip, use min(release + 2 seconds, duration) as a context window, not as evidence of a miss. |
| outcome = made | The ball is visibly seen passing down through the hoop on that attempt. Sound, celebration or a net movement alone is insufficient. |
| outcome = missed | The observed released attempt is definitively resolved without entering the hoop, for example a rebound or floor contact after missing. A rim/backboard touch alone can still lead to a make. |
| outcome = unknown | Occlusion, framing, clip ending, unclear rim passage or unresolved review prevents a reliable outcome label. Never convert unknown into missed. |
| player_id | A stable local roster label only when the shooter's identity is supported by visible continuity or a locally agreed mapping. Leave the form blank to store null when uncertain. Do not infer identity from the result. |
| source / verification_status | Keep manual / pending as required by schema 1.0, even after team review. Review decisions belong in private sidecar notes; do not add unsupported JSON fields or claim verified truth. |

Use capture buttons or numeric fields in the form. The live clock is rounded for display;
capture retains actual currentTime seconds. The browser tool does not guarantee
frame-accurate stepping. Record the attainable timing precision and uncertain releases
rather than claiming a more precise measurement.

Every saved event must satisfy 0 <= start <= release <= end <= video duration. Overlap
is valid; repeated releases get separate stable IDs. Do not use list positions as IDs or
renumber survivors after deletion.

## 4. Clip boundaries and unresolved observations

For evaluation, freeze a half-open release-time window [0, duration): a release exactly
at the next clip's first instant belongs to that next clip. Schema allows an end equal
to duration; that does not change this protocol's release-window rule.

- If the ball is already airborne at the first frame, its release is unobserved. Do not
  invent release_time = 0. Record an excluded candidate in private review notes.
- If release is visible near clip end but the result is not, include the attempt with
  outcome unknown and clamp end to duration.
- A release that cannot be timed reliably cannot be represented by a null timestamp in
  schema 1.0. Record it separately with its reason; do not force a guessed finite time.
- Before looking at system predictions, reviewers must define any unscorable release
  intervals caused by unresolved attempt existence or timing. Use explicit half-open
  intervals [a,b), mask BOTH reference and predictions whose release falls in them,
  and report masked seconds/candidate counts with reasons. Do not remove hard cases
  after seeing model errors. If no exclusion interval can be justified, defer that clip.
- Retain unknown identity/outcome events in event-detection evaluation: these unknowns
  do not make a visible, timed attempt disappear. Report unknown rates separately.

Adjacent clips must not count the same release twice. Preserve privately the selected
window, any offset and all exclusion masks as part of the frozen evaluation record.

## 5. Annotate, review and resolve disagreements

1. Annotator A watches the full authorized clip, then records every eligible release,
   timestamps, local player or unknown, and made/missed/unknown. Save draft edits before
   exporting. Review the list for duplicates and missing attempts.
2. Annotator B independently annotates the same clip/roster mapping without seeing A's
   labels or system predictions. Keep independent exports under separate local names.
3. A reviewer compares attempt existence first, then timing, outcome and identity.
   Rewatch disagreements with both annotators. Keep original exports; record proposed
   changes and reasons keyed by stable event IDs in private review notes.
4. If identity or outcome remains unresolved, retain null/unknown. If existence/release
   timing remains unscorable, apply section 4 before evaluating predictions. Do not
   settle uncertainty by simply choosing the model's answer or majority guessing.
5. Record which clip/events were reviewed, by whom and when, using local labels. Export
   the agreed manual reference and freeze its version. Keep verification_status pending;
   the notes can record review completed without falsely changing schema semantics.

Human annotation/review is an actual team task. This document and its checklist do not
assert those steps were done. Split development and held-out sets by game, not adjacent
frames/clips from the same game.

## 6. Proposed one-to-one temporal matching

This is a proposed baseline protocol, not an implemented detector or official benchmark.
Use an initial release-time tolerance tau = 1.0 seconds, inclusive (+/- 1 second).

Inputs: a frozen reviewed manual reference and candidate predictions for the same clip,
timeline, evaluation window and exclusion masks. Validate finite times, unique nonempty
IDs and labels first. A prediction contains an ID, finite release time, player local ID
or null, and made/missed/unknown outcome; it is separate from the manual-source schema.
Normalize missing prediction identity/outcome to null/unknown explicitly, not to a guess.
Reject malformed predictions and report the evaluation as invalid instead of silently
dropping them. Apply the frozen window/masks to both sides before counting.

1. Create an eligible pair (r,p) only when abs(r.release_time - p.release_time) <= tau.
2. Select a one-to-one matching with the largest possible number of eligible pairs.
   Among maximum-cardinality matchings, minimize the sum of absolute timing errors.
   For exact ties, sort each matching's (reference ID, prediction ID) pairs
   lexicographically and choose the lexicographically smallest pair sequence.
3. Never match using outcome or player labels. Each reference/prediction is used at
   most once. Extra nearby predictions are false positives, not additional true positives.
   Unmatched eligible reference events are false negatives.
4. Record matched IDs, individual timing errors, unmatched IDs, tau, masks and algorithm
   version with the report. Do not substitute independent nearest-neighbor matching:
   for references at 1 and 2 seconds and predictions at 1.8 and 2.8, greedy nearest
   selection can yield one pair, while the required matching has two.

Tune tolerance or other decisions on development games only. Record the tuning procedure
and freeze the chosen tolerance before held-out evaluation. Do not retune on evaluation
errors or present a tuned-on-test result as held-out evidence.

## 7. Detection, labels and unknowns are separate results

Let M be the matched pairs, R the eligible reference set and P the eligible prediction set.

| Quantity | Definition |
| --- | --- |
| Event TP / FP / FN | TP = count(M); FP = count(P) - TP; FN = count(R) - TP |
| Event precision | TP / count(P) |
| Event recall | TP / count(R) |
| Event F1 | 2 * precision * recall / (precision + recall), when both are defined; use 0 when both are defined and their sum is 0 |
| Outcome accuracy on known matched reference | Correct made/missed predictions divided by matched pairs whose reference outcome is made/missed. A prediction of unknown is an abstention and counts as not correct in this denominator. |
| Attribution accuracy on known matched reference | Correct local player predictions divided by matched pairs whose reference player is non-null. Null prediction counts as not correct. Compare shared local IDs, not names. |
| Prediction coverage for each label | Among those known-reference matched pairs, fraction whose prediction is also known (non-unknown outcome or non-null player). |
| Optional conditional label accuracy | Correct labels / pairs where both reference and prediction label are known. Always display this beside coverage and the known-reference accuracy so abstention cannot inflate the apparent result. |
| Outcome unknown rates | Count outcome unknown / eligible event count, separately for reference and predictions, including their unmatched events. |
| Identity unknown rates | Count player null / eligible event count, separately for reference and predictions, including their unmatched events. |

Unknown reference labels cannot be scored for correctness; exclude them only from that
label's denominator, not from event detection. Label accuracies above are conditional on
temporal matches and cannot replace event precision/recall. Missed events and unmatched
predictions still affect detection counts.

Any zero denominator is N/A with the numerator/denominator reported, never 100%. With
positive denominators and no matches, precision/recall are 0. If either is undefined,
F1 is N/A. Report per-clip raw counts; for pooled micro detection metrics sum TP/FP/FN
across eligible clips first. Do not average percentages without naming the aggregation.

## 8. Fictional worked example — not measured performance

The [machine-readable synthetic example](fixtures/annotation-protocol-example.json)
contains a schema-valid manual reference and separate fictional predictions. The enclosing
file is an evaluation fixture, NOT an importable annotation document. Only its reference
object has schema 1.0 shape. No real video exists for this fictional 60-second clip.

| Reference | Release | Player | Outcome | Matched prediction | Predicted release / player / outcome |
| --- | --- | --- | --- | --- | --- |
| ref-01 | 10 | local-player-1 | made | pred-01 | 10.4 / local-player-1 / made |
| ref-02 | 20 | local-player-2 | missed | pred-02 | 19.6 / local-player-1 / unknown |
| ref-03 | 30 | unknown (null) | unknown | pred-03 | 30.8 / unknown (null) / missed |
| ref-04 | 45 | local-player-3 | made | none | — |

pred-04 is unmatched at 55 seconds with unknown player/outcome. No masks apply.
At tau = 1 second, TP = 3, FP = 1 and FN = 1; precision = recall = F1 = 0.75.
Of the two matched references with known outcomes, one prediction is correct and one
abstains: outcome accuracy 1/2 = 0.50, coverage 1/2 = 0.50 and conditional accuracy
1/1 = 1.00. Known-reference player accuracy is 1/2 = 0.50, coverage 2/2 = 1.00 and
conditional accuracy 1/2 = 0.50. Reference outcome/identity unknown rates are each
1/4 = 0.25; prediction rates are each 2/4 = 0.50. These values are not model results.

## 9. Team demo and first local exercise

Preparation: use a fresh checkout, a browser supporting local MP4 playback and the actual
authorized 60–90 second clip. Ensure permission and browser availability before the meeting.

1. Open tests.html directly from disk and run the synthetic checks. Record actual
   PASS/FAIL/NOT RUN results; do not reuse a historical count as a new run. Unsupported
   MP4 generation leaves media checks NOT RUN. Resolve failures before a live demo.
2. Open index.html in a separate tab. Enter a safe reusable clip ID, select the local
   clip, play/pause/seek and capture three timestamps. Create known/unknown shots, show
   sorting/overlap, edit while keeping IDs and cancel/confirm deletion.
3. Export saved events.json to the ignored annotations directory. Reopen the same local
   clip with its original ID, restore the JSON, demonstrate cancel then confirm, and
   show rejection of malformed input and mismatched clip ID/duration.
4. Explain that matching ID/duration is not cryptographic content verification; verify
   the local clip yourself. No upload or detector runs in this tool.
5. Follow the separate manual smoke checklist and record exactly which native file,
   download, keyboard and offline steps ran. Then carry out the two-annotator/reviewer
   procedure above. A synthetic rehearsal alone does not complete real annotation.

If no authorized clip is available, demonstrate only the synthetic test page and label
the real clip demo NOT RUN. Do not replace missing evidence with downloaded or invented
footage. Current tooling supports the demo workflow; production model predictions,
real annotations and human sign-off are not supplied by this preparation issue.

## 10. Local run record and handoff

Keep this record in ignored annotations/ with safe local labels:

| Item | Value / actual status |
| --- | --- |
| Tool commit, browser/version, run date | To be recorded by team |
| Clip ID, duration, timeline offset, game split | To be recorded privately |
| Authorization/access/retention confirmed | NOT RUN until confirmed |
| Annotator A / independent B completed | NOT RUN |
| Disagreement review completed | NOT RUN |
| Frozen reference version, masks, eligible time | NOT RUN |
| Candidate system/version and prediction validity | NOT RUN |
| Matching tau, pairs/unmatched IDs, raw counts | NOT RUN |
| Detection metrics, label denominators, coverage, unknown rates | NOT RUN |
| Real-clip demo and manual smoke | NOT RUN |
| Limitations and next actions | Record evidence without personal data |

The public synthetic example and this guide are reusable preparation materials only.
Do not publish the local footage, review notes or real annotation exports with this guide.
