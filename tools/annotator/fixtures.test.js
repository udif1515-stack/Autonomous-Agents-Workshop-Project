"use strict";

globalThis.runFixtureTests = () => {
  let passed = 0;
  const check = (name, condition) => { if (!condition) throw new Error("FAIL: " + name); passed += 1; };
  const fixtures = globalThis.AnnotationFixtures;
  const validate = globalThis.ShotEvents.validateDocument;
  const before = JSON.stringify(fixtures.valid);
  check("synthetic valid schema", validate(fixtures.valid).valid);
  check("unique synthetic IDs", new Set(fixtures.valid.events.map(event => event.event_id)).size === 3);
  check("unknown player and outcome", fixtures.valid.events[1].player_id === null && fixtures.valid.events[1].outcome === "unknown");
  check("unsorted synthetic input remains valid", validate(fixtures.valid).valid && fixtures.valid.events[0].release_time === 5);
  for (const fixture of fixtures.invalid) {
    const result = validate(fixture.document);
    check("reject " + fixture.name, !result.valid && result.errors.length > 0);
  }
  for (const text of fixtures.malformed) {
    let rejected = false;
    try { JSON.parse(text); } catch { rejected = true; }
    check("malformed synthetic JSON", rejected);
  }
  const roundTrip = JSON.parse(JSON.stringify(fixtures.valid));
  check("JSON preserves every fixture field", JSON.stringify(roundTrip) === before);
  check("JSON preserves null identity", roundTrip.events[1].player_id === null);
  check("validation does not mutate fixtures", JSON.stringify(fixtures.valid) === before);
  return { passed, failed: 0 };
};
