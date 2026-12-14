const test = require("node:test");
const assert = require("node:assert/strict");
const { validateInput } = require("./contract.cjs");
const clip = require("./fixtures/synthetic-clip.json");
const wrongVideo = require("./fixtures/synthetic-invalid-video.json");

test("synthetic clip, unknown labels and explicit mapping", () => validateInput(clip));
test("reject a different source video", () => assert.throws(() => validateInput(wrongVideo), /video mismatch/));
test("absolute timestamps on the full source video", () => {
  const input = structuredClone(clip);
  const predictions = input.predictions;
  for (const event of predictions.events) event.release_time += predictions.offset_seconds;
  Object.assign(predictions, { timeline: "full-video", offset_seconds: 0, duration_seconds: 120 });
  validateInput(input);
  predictions.offset_seconds = 35;
  assert.throws(() => validateInput(input), /timebase/);
});

for (const [name, change] of [
  ["duplicate prediction", x => x.predictions.events.push(x.predictions.events[0])],
  ["invalid outcome", x => { x.predictions.events[0].outcome = "no"; }],
  ["missing identity", x => { delete x.predictions.events[0].player_id; }],
  ["unmapped player", x => { x.predictions.player_map = {}; }],
  ["out-of-range release", x => { x.predictions.events[0].release_time = 31; }],
  ["nonfinite tolerance", x => { x.tolerance_seconds = Infinity; }],
  ["missing producer version", x => { delete x.predictions.run_version; }],
  ["invalid manual reference", x => { x.reference.events[0].source = "automatic"; }],
  ["clip misses window start", x => { x.predictions.offset_seconds = 41; }],
  ["ambiguous clock", x => { delete x.predictions.timeline; }],
  ["empty window", x => { x.window = [40, 40]; }],
  ["mask outside window", x => { x.exclusions[0].interval = [39, 42]; }],
  ["overlapping masks", x => x.exclusions.push({ interval: [50.5, 52], reason: "fictional" })]
]) {
  test("reject " + name, () => {
    const input = structuredClone(clip);
    change(input);
    assert.throws(() => validateInput(input), TypeError);
  });
}
