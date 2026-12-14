const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate } = require("./evaluate.cjs");
const { match } = require("./matching.cjs");
const clip = require("./fixtures/synthetic-clip.json");
const guide = require("../annotator/fixtures/annotation-protocol-example.json");

test("reproduce the published fictional guide example", () => {
  const roster = ["local-player-1", "local-player-2", "local-player-3"];
  const report = evaluate({ ...clip, reference: guide.reference, roster,
    window: guide.evaluation_window_seconds, tolerance_seconds: guide.tolerance_seconds, exclusions: [],
    predictions: { ...clip.predictions, video_id: guide.reference.video.id, timeline: "full-video",
      offset_seconds: 0, duration_seconds: 60, events: guide.predictions,
      player_map: Object.fromEntries(roster.map(id => [id, id])) } });
  const e = guide.expected;
  assert.deepEqual(report.matches.map(m => [m.reference_id, m.prediction_id]), e.pairs);
  assert.deepEqual(report.matches.map(m => m.error_seconds), [0.4, -0.4, 0.8]);
  assert.deepEqual(report.unmatched_reference, ["ref-04"]);
  assert.deepEqual(report.unmatched_predictions, ["pred-04"]);
  const d = report.detection;
  assert.deepEqual([d.tp, d.fp, d.fn], [e.true_positives, e.false_positives, e.false_negatives]);
  for (const key of ["precision", "recall", "f1"]) assert.equal(d[key].value, e[key]);
  for (const [label, unknown] of [["outcome", "outcome"], ["attribution", "player"]]) {
    const metrics = report[label];
    assert.equal(metrics.accuracy.value, e[label + "_accuracy_on_known_matched_reference"]);
    assert.equal(metrics.coverage.value, e[label + "_prediction_coverage_on_known_matched_reference"]);
    assert.equal(metrics.accuracy_when_both_known.value, e[label + "_accuracy_when_both_known"]);
    assert.equal(metrics.reference_unknown.value, e["reference_" + unknown + "_unknown_rate"]);
    assert.equal(metrics.prediction_unknown.value, e["prediction_" + unknown + "_unknown_rate"]);
  }
});

test("clip-relative fixture applies offset, mask and player mapping", () => {
  const report = evaluate(clip);
  assert.deepEqual(report.masked, { reference: 0, predictions: 1 });
  assert.equal(report.masked_seconds, 1);
  assert.equal(report.matches[0].error_seconds, 0.25);
  assert.deepEqual(report.attribution.accuracy, { numerator: 1, denominator: 1, value: 1 });
});

test("matching agrees with exhaustive enumeration for 729 small timelines", () => {
  // Enumerate all partial assignments independently, in ID order. On equal
  // count and cost the first assignment visited is the lexical winner.
  function brute(refs, preds) {
    let best = [];
    let cost = 0n;
    function visit(i, available, chosen, sum) {
      if (i === refs.length) {
        if (chosen.length > best.length || (chosen.length === best.length && sum < cost)) {
          best = chosen;
          cost = sum;
        }
        return;
      }
      for (const p of available) {
        const diff = p.time - refs[i].time;
        const abs = diff < 0n ? -diff : diff;
        if (abs <= 1n) visit(i + 1, available.filter(e => e !== p), [...chosen, [refs[i], p]], sum + abs);
      }
      visit(i + 1, available, chosen, sum);
    }
    visit(0, preds, [], 0n);
    return best;
  }
  for (let code = 0; code < 3 ** 6; code++) {
    const events = Array.from({ length: 6 }, (_, i) => ({
      event_id: String(i), time: BigInt(Math.floor(code / 3 ** i) % 3)
    }));
    const refs = events.slice(0, 3);
    const preds = events.slice(3);
    assert.deepEqual(match(refs.slice().reverse(), preds.slice().reverse(), 1n), brute(refs, preds));
  }
});
