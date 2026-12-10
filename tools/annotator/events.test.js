"use strict";

// Synthetic examples only. Load after events.js, then call runShotEventTests().
globalThis.runShotEventTests = () => {
  const { createDocument, validateDocument } = globalThis.ShotEvents;
  let passed = 0;
  function check(name, condition) {
    if (!condition) throw new Error("FAIL: " + name);
    passed += 1;
  }
  function example() {
    return {
      schema_version: "1.0",
      video: { id: "synthetic-clip", duration_seconds: 10 },
      events: [{
        event_id: "shot-1", event_type: "shot", player_id: null,
        start_time: 0, release_time: 1.25, end_time: 10,
        outcome: "unknown", source: "manual", verification_status: "pending"
      }]
    };
  }
  function invalid(name, mutate) {
    const document = example();
    mutate(document);
    const result = validateDocument(document);
    check(name, !result.valid && result.errors.length > 0);
  }
  check("empty document", validateDocument(createDocument("synthetic", 0)).valid);
  check("unknown outcome and null player; inclusive clip boundaries", validateDocument(example()).valid);
  for (const outcome of ["made", "missed", "unknown"]) {
    const document = example();
    document.events[0].outcome = outcome;
    document.events[0].player_id = "local-player-1";
    check(outcome + " with local player", validateDocument(document).valid);
  }
  const original = example();
  const before = JSON.stringify(original);
  validateDocument(original);
  check("validation does not mutate IDs or input", JSON.stringify(original) === before);
  const two = example();
  two.events.push({ ...two.events[0], event_id: "shot-2" });
  check("unique IDs and overlapping shots", validateDocument(two).valid);
  two.events.shift();
  check("remaining ID stable after deletion", two.events[0].event_id === "shot-2" && validateDocument(two).valid);
  const instant = example();
  instant.events[0].start_time = instant.events[0].release_time = instant.events[0].end_time = 0;
  check("equal timestamps", validateDocument(instant).valid);
  invalid("duplicate IDs", d => d.events.push({ ...d.events[0] }));
  invalid("blank event ID", d => { d.events[0].event_id = " "; });
  invalid("blank player ID", d => { d.events[0].player_id = "\t"; });
  invalid("numeric player ID", d => { d.events[0].player_id = 7; });
  invalid("missing player field", d => { delete d.events[0].player_id; });
  invalid("bad outcome", d => { d.events[0].outcome = "yes"; });
  invalid("unsupported version", d => { d.schema_version = "2.0"; });
  invalid("missing version", d => { delete d.schema_version; });
  invalid("non-shot event", d => { d.events[0].event_type = "pass"; });
  invalid("non-manual source", d => { d.events[0].source = "model"; });
  invalid("false verification claim", d => { d.events[0].verification_status = "verified"; });
  for (const field of ["start_time", "release_time", "end_time"]) {
    for (const value of [NaN, Infinity, -Infinity, "1", null, undefined]) {
      invalid(field + " invalid " + String(value), d => { d.events[0][field] = value; });
    }
  }
  invalid("negative start", d => { d.events[0].start_time = -1; });
  invalid("release before start", d => { d.events[0].start_time = 2; });
  invalid("end before release", d => { d.events[0].end_time = 1; });
  invalid("end beyond duration", d => { d.events[0].end_time = 11; });
  for (const value of [NaN, Infinity, -1, "10", null]) {
    invalid("invalid duration " + String(value), d => { d.video.duration_seconds = value; });
  }
  invalid("blank video ID", d => { d.video.id = ""; });
  invalid("video missing", d => { delete d.video; });
  invalid("video null", d => { d.video = null; });
  invalid("events object", d => { d.events = {}; });
  invalid("null event", d => { d.events[0] = null; });
  invalid("sparse event array", d => { delete d.events[0]; });
  invalid("unknown document metadata", d => { d.private_path = "/synthetic/path"; });
  invalid("unknown event metadata", d => { d.events[0].extra = true; });
  for (const value of [null, [], "text", 3]) {
    check("malformed root " + String(value), !validateDocument(value).valid);
  }
  let threw = false;
  try { createDocument("", -1); } catch (error) { threw = error instanceof TypeError; }
  check("factory rejects invalid metadata", threw);
  return { passed, failed: 0 };
};
