"use strict";

// Classic script: works from file:// without imports, dependencies or storage.
globalThis.ShotEvents = (() => {
  const SCHEMA_VERSION = "1.0";
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const isId = value => typeof value === "string" && value.trim().length > 0;

  function validateDocument(document) {
    const errors = [];
    function shape(value, keys, path) {
      if (!isRecord(value)) {
        errors.push(path + " must be an object");
        return false;
      }
      for (const key of keys) {
        if (!Object.hasOwn(value, key)) errors.push(path + "." + key + " is required");
      }
      for (const key of Object.keys(value)) {
        if (!keys.includes(key)) errors.push(path + "." + key + " is unsupported");
      }
      return true;
    }
    if (!shape(document, ["schema_version", "video", "events"], "document")) {
      return { valid: false, errors };
    }
    if (document.schema_version !== SCHEMA_VERSION) errors.push("schema_version must be 1.0");
    let duration;
    if (shape(document.video, ["id", "duration_seconds"], "video")) {
      if (!isId(document.video.id)) errors.push("video.id must be a nonempty local identifier");
      duration = document.video.duration_seconds;
      if (!Number.isFinite(duration) || duration < 0) {
        errors.push("video.duration_seconds must be finite and nonnegative");
      }
    }
    if (!Array.isArray(document.events)) {
      errors.push("events must be an array");
      return { valid: false, errors };
    }
    const ids = new Set();
    // Index iteration also rejects sparse arrays instead of silently skipping holes.
    for (let index = 0; index < document.events.length; index += 1) {
      const event = document.events[index];
      const path = "events[" + index + "]";
      if (!shape(event, ["event_id", "event_type", "player_id", "start_time",
        "release_time", "end_time", "outcome", "source", "verification_status"], path)) continue;
      if (!isId(event.event_id)) errors.push(path + ".event_id must be nonempty");
      else if (ids.has(event.event_id)) errors.push(path + ".event_id is duplicated");
      else ids.add(event.event_id);
      if (event.event_type !== "shot") errors.push(path + ".event_type must be shot");
      if (event.player_id !== null && !isId(event.player_id)) {
        errors.push(path + ".player_id must be a nonempty local identifier or null");
      }
      if (!["made", "missed", "unknown"].includes(event.outcome)) {
        errors.push(path + ".outcome must be made, missed or unknown");
      }
      if (event.source !== "manual") errors.push(path + ".source must be manual");
      if (event.verification_status !== "pending") {
        errors.push(path + ".verification_status must be pending");
      }
      const times = [event.start_time, event.release_time, event.end_time];
      if (!times.every(Number.isFinite)) errors.push(path + " times must be finite numbers");
      else if (!(0 <= times[0] && times[0] <= times[1] && times[1] <= times[2] &&
        times[2] <= duration)) {
        errors.push(path + " must satisfy 0 <= start <= release <= end <= duration");
      }
    }
    return { valid: errors.length === 0, errors };
  }

  function createDocument(videoId, durationSeconds) {
    const document = {
      schema_version: SCHEMA_VERSION,
      video: { id: videoId, duration_seconds: durationSeconds },
      events: []
    };
    const result = validateDocument(document);
    if (!result.valid) throw new TypeError(result.errors.join("; "));
    return document;
  }

  return Object.freeze({ SCHEMA_VERSION, createDocument, validateDocument });
})();
