const fs = require("node:fs");
const { validateInput } = require("./contract.cjs");
const { match, byId } = require("./matching.cjs");

// Use the decimal representation of each validated JSON number. Integer
// arithmetic keeps offset addition, inclusive boundaries and cost ties exact.
function decimal(value) {
  const [mantissa, exponent = 0] = String(value).split("e");
  const [whole, fraction = ""] = mantissa.split(".");
  return { digits: BigInt(whole + fraction), places: fraction.length - Number(exponent) };
}

function clock(values) {
  let places = 0;
  for (const value of values) places = Math.max(places, decimal(value).places);
  return {
    ticks(value) {
      const d = decimal(value);
      return d.digits * 10n ** BigInt(places - d.places);
    },
    seconds(ticks) { return Number(ticks.toString() + "e-" + places); }
  };
}

function select(events, offset, window, masks, ticks) {
  const eligible = [];
  let masked = 0;
  let outside = 0;
  for (const event of events) {
    const time = ticks(event.release_time) + offset;
    if (time < window[0] || time >= window[1]) outside++;
    else if (masks.some(([start, end]) => start <= time && time < end)) masked++;
    else eligible.push({ ...event, time });
  }
  return { eligible, masked, outside };
}

function rate(numerator, denominator) {
  return { numerator, denominator, value: denominator ? numerator / denominator : null };
}

function labels(pairs, refs, preds, field, unknown) {
  const known = pairs.filter(([ref]) => ref[field] !== unknown);
  const covered = known.filter(([, pred]) => pred[field] !== unknown);
  const correct = covered.filter(([ref, pred]) => ref[field] === pred[field]).length;
  const unknownRate = events => rate(events.filter(e => e[field] === unknown).length, events.length);
  return {
    accuracy: rate(correct, known.length), coverage: rate(covered.length, known.length),
    accuracy_when_both_known: rate(correct, covered.length),
    reference_unknown: unknownRate(refs), prediction_unknown: unknownRate(preds)
  };
}

function unmatched(events, matched) {
  const used = new Set(matched);
  return events.filter(e => !used.has(e)).sort(byId).map(e => e.event_id);
}

function evaluate(input) {
  validateInput(input);
  const { reference, predictions, exclusions, tolerance_seconds } = input;
  const times = clock([tolerance_seconds, predictions.offset_seconds, ...input.window,
    ...exclusions.flatMap(m => m.interval), ...reference.events.map(e => e.release_time),
    ...predictions.events.map(e => e.release_time)]);
  const window = input.window.map(times.ticks);
  const masks = exclusions.map(m => m.interval.map(times.ticks));
  const r = select(reference.events, 0n, window, masks, times.ticks);
  const p = select(predictions.events, times.ticks(predictions.offset_seconds), window, masks, times.ticks);
  for (const pred of p.eligible) {
    if (pred.player_id !== null) pred.player_id = predictions.player_map[pred.player_id];
  }
  const pairs = match(r.eligible, p.eligible, times.ticks(tolerance_seconds));
  const tp = pairs.length;
  const nr = r.eligible.length;
  const np = p.eligible.length;
  const f1 = rate(2 * tp, nr + np);
  if (!nr || !np) f1.value = null; // Protocol requires both precision and recall to be defined.
  return {
    algorithm_version: "1.0", video_id: reference.video.id, reference_version: input.reference_version,
    producer: predictions.producer, run_version: predictions.run_version,
    tolerance_seconds, window: input.window, exclusions,
    masked_seconds: times.seconds(masks.reduce((sum, [a, b]) => sum + b - a, 0n)),
    masked: { reference: r.masked, predictions: p.masked },
    outside_window: { reference: r.outside, predictions: p.outside },
    matches: pairs.map(([ref, pred]) => {
      const error = times.seconds(pred.time - ref.time);
      return { reference_id: ref.event_id, prediction_id: pred.event_id,
        reference_seconds: times.seconds(ref.time), prediction_seconds: times.seconds(pred.time),
        error_seconds: error, absolute_error_seconds: Math.abs(error) };
    }),
    unmatched_reference: unmatched(r.eligible, pairs.map(([ref]) => ref)),
    unmatched_predictions: unmatched(p.eligible, pairs.map(([, pred]) => pred)),
    detection: { tp, fp: np - tp, fn: nr - tp, precision: rate(tp, np), recall: rate(tp, nr), f1 },
    outcome: labels(pairs, r.eligible, p.eligible, "outcome", "unknown"),
    attribution: labels(pairs, r.eligible, p.eligible, "player_id", null)
  };
}

module.exports = { evaluate };
if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: node evaluate.cjs INPUT.json");
    const report = evaluate(JSON.parse(fs.readFileSync(process.argv[2], "utf8")));
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
