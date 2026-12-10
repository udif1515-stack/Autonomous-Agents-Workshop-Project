# Manual shot event schema 1.0

This is a human annotation format, not independently verified truth. Every label remains
`verification_status: "pending"`. No automated detector or human review is implied.

Load `events.js` as a classic local script before consumers. It exposes
`globalThis.ShotEvents`: `SCHEMA_VERSION`, `createDocument(videoId, durationSeconds)`
and `validateDocument(value)`. No imports, package installation, network, DOM or storage
are needed. The entry point is unchanged; wiring this model into editing/export is later work.

`createDocument` returns a fresh empty document or throws TypeError for invalid video
metadata. `validateDocument` accepts a parsed JSON value and returns
`{valid: boolean, errors: string[]}`. It does not mutate, repair, sort, coerce or reassign
IDs. Malformed JSON must be handled by the caller before validation. Render error strings
using textContent, because field names can originate in untrusted input.

## Required fields

| Object | Fields and constraints |
| --- | --- |
| Document | schema_version exactly string "1.0"; video object; events array |
| video | id: nonempty local identifier string; duration_seconds: finite number >= 0 |
| Event | event_id: nonempty string unique within the document; event_type: "shot" |
| Event identity | player_id: nonempty local identifier string or null for unknown |
| Event timing | start_time, release_time, end_time: finite numbers in seconds |
| Event labels | outcome: "made", "missed" or "unknown"; source: "manual"; verification_status: "pending" |

All listed fields are required; unknown fields are rejected at each level. Empty or
whitespace-only identifiers are invalid. Identifiers are case-sensitive and retained
exactly; callers should choose opaque local IDs without names, secrets or filesystem
paths. Validation cannot establish consent or determine whether an ID contains private
information. Do not use it as a privacy scanner.

Times must satisfy `0 <= start_time <= release_time <= end_time <= duration_seconds`.
Equal boundaries, fractional seconds, overlapping events and an empty events array are
allowed. Numeric strings, null times, NaN and infinities are rejected. Array order is
retained and need not be chronological.

Assign each event ID once when creating the event, check uniqueness against the current
document, then retain it during edits, deletion of other events and export/restore.
Do not derive IDs from array positions or renumber surviving events. The validator never
generates IDs; callers own allocation. Video IDs are local labels, not a content hash.

## Synthetic valid example

This fictional document contains no real footage or personal information:

```json
{
  "schema_version": "1.0",
  "video": {"id": "synthetic-clip", "duration_seconds": 10},
  "events": [{
    "event_id": "shot-1",
    "event_type": "shot",
    "player_id": null,
    "start_time": 0,
    "release_time": 1.25,
    "end_time": 10,
    "outcome": "unknown",
    "source": "manual",
    "verification_status": "pending"
  }]
}
```

Invalid variants include duplicating shot-1, setting release_time to 11, omitting
player_id, supplying a numeric string timestamp or marking verification_status verified.

## Dependency-free example checks

Load `events.js`, then `events.test.js` as classic scripts in a local browser test
context and call `runShotEventTests()`. It returns passed/failed counts and throws on
the first failure. The checks are plain JavaScript and can also be evaluated in a
JavaScript runtime with no browser shims. They use synthetic in-memory examples only.
The test file does not load automatically in the annotator. A dedicated browser test
page and the full end-to-end smoke workflow belong to issue #13.

Record the actual runtime and returned counts; instructions alone are not a test result.
