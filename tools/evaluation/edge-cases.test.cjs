const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate } = require("./evaluate.cjs");
const clip = require("./fixtures/synthetic-clip.json");

// Reference times use the source clock. Prediction times use the fixture's
// clip clock (35 seconds later on the source). IDs survive input reordering.
function bundle(referenceTimes, predictionTimes) {
  const input = structuredClone(clip);
  input.reference.events = referenceTimes.map((time, i) => ({
    ...clip.reference.events[0], event_id: "r" + i,
    start_time: time, release_time: time, end_time: time
  }));
  input.predictions.events = predictionTimes.map((time, i) => ({
    ...clip.predictions.events[0], event_id: "p" + i, release_time: time
  }));
  return input;
}

function pairIds(report) {
  return report.matches.map(m => [m.reference_id, m.prediction_id]);
}

test("nearest pair would leave a matchable release unmatched", () => {
  const report = evaluate(bundle([41, 42], [6.8, 7.8]));
  assert.deepEqual(pairIds(report), [["r0", "p0"], ["r1", "p1"]]);
});

test("equal-cost pairs use IDs even when input and time order disagree", () => {
  const input = bundle([42, 42.25], [7.75, 7.5]);
  input.reference.events.reverse();
  input.predictions.events.reverse();
  assert.deepEqual(pairIds(evaluate(input)), [["r0", "p0"], ["r1", "p1"]]);
});

test("inclusive decimal tolerance accepts both boundaries only", () => {
  for (const [release, expected] of [[6.9, 1], [7.1, 1], [6.899999, 0], [7.100001, 0]]) {
    const input = bundle([42], [release]);
    input.tolerance_seconds = 0.1;
    assert.equal(evaluate(input).detection.tp, expected);
  }
});

test("identical releases with different IDs leave an extra false positive", () => {
  const report = evaluate(bundle([42], [7, 7]));
  assert.deepEqual(report.unmatched_predictions, ["p1"]);
  assert.equal(report.detection.fp, 1);
});

test("reject duplicate IDs, malformed masked events and incompatible timelines before scoring", () => {
  const input = bundle([42], [7, 15]);
  input.predictions.events[1].event_id = "p0";
  assert.throws(() => evaluate(input), /duplicate prediction ID/);
  input.predictions.events[1].event_id = "p1";
  input.predictions.events[1].outcome = "invalid";
  assert.throws(() => evaluate(input), /Invalid outcome/);
  input.predictions.events[1].outcome = "unknown";
  input.predictions.offset_seconds = 41;
  assert.throws(() => evaluate(input), /timebase mismatch/);
});

test("both sides use [40,60) and exclude [50,51) after offset conversion", () => {
  const report = evaluate(bundle([39, 40, 50, 51, 60], [4, 5, 15, 16, 25]));
  assert.deepEqual(pairIds(report), [["r1", "p1"], ["r3", "p3"]]);
  assert.deepEqual(report.masked, { reference: 1, predictions: 1 });
  assert.deepEqual(report.outside_window, { reference: 2, predictions: 2 });
});

test("empty denominators produce N/A and defined zero scores stay zero", () => {
  for (const [refs, preds, precision, recall, f1] of [
    [[], [], null, null, null], [[42], [], null, 0, null],
    [[], [7], 0, null, null], [[42], [10], 0, 0, 0]
  ]) {
    const d = evaluate(bundle(refs, preds)).detection;
    assert.deepEqual([d.precision.value, d.recall.value, d.f1.value], [precision, recall, f1]);
    assert.deepEqual([d.tp, d.fp, d.fn], [0, preds.length, refs.length]);
  }
});

test("unknown reference and abstaining prediction contribute to different denominators", () => {
  const input = bundle([42, 44], [7, 9]);
  Object.assign(input.reference.events[0], { outcome: "unknown", player_id: null });
  Object.assign(input.predictions.events[1], { outcome: "unknown", player_id: null });
  const report = evaluate(input);
  assert.equal(report.detection.tp, 2);
  for (const metric of [report.outcome, report.attribution]) {
    assert.deepEqual(metric.accuracy, { numerator: 0, denominator: 1, value: 0 });
    assert.deepEqual(metric.coverage, metric.accuracy);
    assert.deepEqual(metric.accuracy_when_both_known, { numerator: 0, denominator: 0, value: null });
    assert.deepEqual(metric.reference_unknown, { numerator: 1, denominator: 2, value: 0.5 });
    assert.deepEqual(metric.prediction_unknown, metric.reference_unknown);
  }
});
