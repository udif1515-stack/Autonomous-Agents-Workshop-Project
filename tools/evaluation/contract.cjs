const fs = require("node:fs");
require("../annotator/events.js");

function requireValue(condition, message) {
  if (!condition) throw new TypeError(message);
}

function fields(value, names, where) {
  requireValue(value !== null && typeof value === "object" && !Array.isArray(value)
    && Object.keys(value).length === names.length && names.every(key => Object.hasOwn(value, key)),
  where + " has missing or unexpected fields");
}

function identifier(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function seconds(value) {
  return Number.isFinite(value) && value >= 0;
}

function interval(pair, lower, upper, where) {
  requireValue(Array.isArray(pair) && pair.length === 2 && pair.every(seconds)
    && lower <= pair[0] && pair[0] < pair[1] && pair[1] <= upper, "Invalid " + where);
}

function validateInput(input) {
  fields(input, ["contract_version", "reference", "reference_version", "window", "exclusions",
    "tolerance_seconds", "roster", "predictions"], "Input");
  requireValue(input.contract_version === "1.0" && identifier(input.reference_version), "Invalid version");
  const reference = globalThis.ShotEvents.validateDocument(input.reference);
  requireValue(reference.valid, "Invalid schema 1.0 reference: " + reference.errors.join(", "));
  const { video, events } = input.reference;
  interval(input.window, 0, video.duration_seconds, "window");
  requireValue(seconds(input.tolerance_seconds), "Invalid tolerance");
  requireValue(Array.isArray(input.exclusions), "Expected exclusions array");
  let previousEnd = input.window[0];
  for (const mask of input.exclusions) {
    fields(mask, ["interval", "reason"], "Exclusion");
    interval(mask.interval, previousEnd, input.window[1], "exclusion");
    requireValue(identifier(mask.reason), "Missing exclusion reason");
    previousEnd = mask.interval[1];
  }

  requireValue(Array.isArray(input.roster) && input.roster.every(identifier), "Invalid local roster");
  const roster = new Set(input.roster);
  requireValue(roster.size === input.roster.length, "Duplicate roster ID");
  requireValue(events.every(e => e.player_id === null || roster.has(e.player_id)), "Unknown reference player");
  const p = input.predictions;
  fields(p, ["video_id", "timeline", "offset_seconds", "duration_seconds", "producer",
    "run_version", "player_map", "events"], "Predictions");
  requireValue(p.video_id === video.id, "Prediction source video mismatch");
  requireValue(identifier(p.producer) && identifier(p.run_version), "Missing prediction provenance");
  requireValue(seconds(p.offset_seconds) && seconds(p.duration_seconds), "Invalid prediction timebase");
  const end = p.offset_seconds + p.duration_seconds;
  if (p.timeline === "full-video") {
    requireValue(p.offset_seconds === 0 && p.duration_seconds === video.duration_seconds,
      "Full-video timebase mismatch");
  } else {
    requireValue(p.timeline === "clip-relative" && end <= video.duration_seconds
      && p.offset_seconds <= input.window[0] && input.window[1] <= end, "Clip timebase mismatch");
  }
  requireValue(p.player_map !== null && typeof p.player_map === "object" && !Array.isArray(p.player_map),
    "Invalid player map");
  for (const [id, local] of Object.entries(p.player_map)) {
    requireValue(identifier(id) && roster.has(local), "Invalid local player mapping");
  }
  requireValue(Array.isArray(p.events), "Expected prediction events array");
  const ids = new Set();
  for (const event of p.events) {
    fields(event, ["event_id", "release_time", "player_id", "outcome"], "Prediction event");
    requireValue(identifier(event.event_id) && !ids.has(event.event_id), "Invalid or duplicate prediction ID");
    ids.add(event.event_id);
    requireValue(seconds(event.release_time) && event.release_time <= p.duration_seconds, "Invalid release time");
    requireValue(["made", "missed", "unknown"].includes(event.outcome), "Invalid outcome");
    requireValue(event.player_id === null || (identifier(event.player_id) && Object.hasOwn(p.player_map, event.player_id)),
      "Unmapped prediction player");
  }
}

module.exports = { validateInput };

if (require.main === module) {
  try {
    requireValue(process.argv.length === 3, "Usage: node contract.cjs INPUT.json");
    validateInput(JSON.parse(fs.readFileSync(process.argv[2], "utf8")));
    console.log("Valid evaluation input");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
