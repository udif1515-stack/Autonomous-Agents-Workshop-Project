"use strict";

// SYNTHETIC ONLY: fictional labels/times, no real footage, paths or personal data.
globalThis.AnnotationFixtures = (() => {
  const valid = {
    schema_version: "1.0",
    video: { id: "synthetic-fixture-clip", duration_seconds: 10 },
    // Deliberately unsorted; overlapping shots and unknown values are valid.
    events: [
      { event_id: "synthetic-shot-late", event_type: "shot", player_id: "synthetic-player-2",
        start_time: 4, release_time: 5, end_time: 6, outcome: "missed", source: "manual", verification_status: "pending" },
      { event_id: "synthetic-shot-unknown", event_type: "shot", player_id: null,
        start_time: 0, release_time: 1, end_time: 3, outcome: "unknown", source: "manual", verification_status: "pending" },
      { event_id: "synthetic-shot-made", event_type: "shot", player_id: "synthetic-player-1",
        start_time: 2, release_time: 2.5, end_time: 4.5, outcome: "made", source: "manual", verification_status: "pending" }
    ]
  };
  const copy = () => JSON.parse(JSON.stringify(valid));
  const variant = (name, mutate) => { const document = copy(); mutate(document); return { name, document }; };
  const invalid = [
    variant("unsupported-version", d => { d.schema_version = "2.0"; }),
    variant("duplicate-id", d => { d.events[1].event_id = d.events[0].event_id; }),
    variant("negative-time", d => { d.events[0].start_time = -1; }),
    variant("reversed-time", d => { d.events[0].release_time = 3; }),
    variant("beyond-duration", d => { d.events[0].end_time = 11; }),
    variant("numeric-string-time", d => { d.events[0].release_time = "5"; }),
    variant("missing-player", d => { delete d.events[1].player_id; }),
    variant("blank-player", d => { d.events[0].player_id = " "; }),
    variant("unsupported-outcome", d => { d.events[0].outcome = "maybe"; }),
    variant("unverified-truth-claim", d => { d.events[0].verification_status = "verified"; }),
    variant("extra-metadata", d => { d.synthetic_extra = true; }),
    { name: "wrong-root-type", document: null }
  ];
  const malformed = ["{", '{"schema_version":"1.0",}', "not JSON"];
  function freeze(value) {
    if (value !== null && typeof value === "object") {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  }
  return freeze({ valid, invalid, malformed });
})();
