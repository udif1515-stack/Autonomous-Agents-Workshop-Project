// For absolute distance on a line, uncrossing two pairs preserves feasibility
// and cannot increase their total error. A time-ordered DP therefore finds
// the best count and cost, even if the ID tie-break later chooses crossed pairs.
function optimum(refs, preds, tolerance) {
  const empty = { count: 0, cost: 0n };
  let previous = Array(preds.length + 1).fill(empty);
  for (const ref of refs) {
    const row = [empty];
    for (const [j, pred] of preds.entries()) {
      let best = better(previous[j + 1], row[j]);
      const distance = absolute(ref.time - pred.time);
      if (distance <= tolerance) {
        const prefix = previous[j];
        best = better(best, { count: prefix.count + 1, cost: prefix.cost + distance });
      }
      row.push(best);
    }
    previous = row;
  }
  return previous.at(-1);
}

function absolute(n) { return n < 0n ? -n : n; }
function better(a, b) {
  if (a.count !== b.count) return a.count > b.count ? a : b;
  return a.cost <= b.cost ? a : b;
}
function byId(a, b) {
  return a.event_id < b.event_id ? -1 : Number(a.event_id > b.event_id);
}
function byTime(a, b) {
  return a.time < b.time ? -1 : Number(a.time > b.time);
}

function match(refs, preds, tolerance) {
  let remainingRefs = refs.slice().sort(byTime);
  let remainingPreds = preds.slice().sort(byTime);
  let target = optimum(remainingRefs, remainingPreds, tolerance);
  const pairs = [];
  // Try the next ID pair in lexical order. Accept it only if the remaining
  // graph can still attain the original count and exact minimum cost.
  for (const ref of refs.slice().sort(byId)) {
    if (target.count === 0) break;
    remainingRefs = remainingRefs.filter(event => event !== ref);
    for (const pred of remainingPreds.slice().sort(byId)) {
      const distance = absolute(ref.time - pred.time);
      if (distance > tolerance || distance > target.cost) continue;
      const rest = remainingPreds.filter(event => event !== pred);
      const suffix = optimum(remainingRefs, rest, tolerance);
      if (suffix.count + 1 === target.count && suffix.cost + distance === target.cost) {
        pairs.push([ref, pred]);
        remainingPreds = rest;
        target = suffix;
        break;
      }
    }
  }
  return pairs;
}

module.exports = { match, byId };
