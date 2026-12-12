# Offline annotator verification and smoke checklist

This checklist is a procedure, not evidence that any step ran. All examples and automated
fixtures are synthetic. Human labels are not independently verified truth.

## Automated checks from disk

1. Open `tests.html` in a modern browser from the local checkout. No server, package
   install, build step or network access is needed; keep the repository files together.
2. Start with a fresh page and click **Run offline synthetic checks** once. Do not load
   real footage or annotations into this test workspace. Keep the tab visible while
   Canvas/MediaRecorder generates short fictional color clips.
3. Record every suite's PASS/FAIL/NOT RUN result and count, the commit SHA, browser/version
   and date. Expand the actual suite details when investigating a failure. Reload before
   another run; tests are destructive to their own in-memory workspace.
4. Browsers without MP4 MediaRecorder support report media-dependent suites NOT RUN.
   Fixtures/schema checks still run. Unsupported runtime is not a pass.
5. Confirm download/confirmation tests use stubs: they validate Blob/URL/labels and
   accept/cancel logic, but do not save files through the OS or constitute human review.

The new fixture module is `fixtures/synthetic-documents.js`; it contains a valid,
deliberately unsorted/overlapping example, invalid documents and malformed JSON strings.
It is loaded as a local classic script, so file:// CORS restrictions do not require
fetching fixtures. Existing suites exercise actual application sorting, stable IDs,
capture, CRUD, safe text rendering, JSON round trip, video mismatch and replacement.

The test page has a static DOM fixture matching the application's controls and script
order; production controllers/schema/styles are loaded directly, not copied or mocked.
When changing the UI, keep required controls synchronized in index.html and tests.html.
Application code/CSP are unchanged by this test harness.

## Manual end-to-end smoke

Use index.html in a separate fresh tab. Authorized real footage must stay local outside
Git in an ignored private directory. Prefer an authorized synthetic clip for verification.
No media is supplied or downloaded by this checklist. Never use real names/secrets in IDs.

- [ ] Record date, browser/version, OS, commit, clip origin (synthetic or authorized local),
      codec/container, duration and consent status without private paths.
- [ ] With network disconnected or browser offline mode enabled, open/reload index.html.
      Confirm styles, ready status and readable privacy rules; record any console errors
      and unexpected network requests. Do not change security/privacy settings.
- [ ] Before video metadata, capture/form/export/restore controls are disabled.
- [ ] Choose a browser-supported local MP4 with native file picker; verify finite duration,
      play/pause and seeking. Confirm live seconds advance and all three capture buttons
      use actual playback currentTime.
- [ ] Create shots with made/missed/unknown outcome and known/blank player ID. Confirm
      unknown identity remains null and overlap is allowed. Add shots out of order and
      verify release-time sorting.
- [ ] Try missing, negative, reversed and beyond-duration timestamps. Confirm visible
      errors and unchanged saved events. Edit a shot, cancel and confirm overwrite.
- [ ] Delete one shot, cancel and confirm. Verify surviving IDs remain unchanged, and
      adding a new event does not renumber or reuse deleted IDs.
- [ ] Type an HTML-like synthetic player ID and verify literal text without created
      markup or execution. Keep tests fictional; never paste real secrets.
- [ ] Export saved events.json through the real browser download/save UI. Save inside
      the project workspace's ignored annotations directory. Verify UTF-8 JSON, expected
      schema fields/IDs/outcomes/times/nulls, and absence of collected filename/path/media
      bytes/credentials. Confirm unsaved form edits are excluded.
- [ ] Restore the matching local JSON; cancel once and retain saved events/draft, then
      confirm replacement. Compare IDs, outcomes, timestamps and unknown values.
- [ ] Try malformed JSON, unsupported version, duplicate IDs, invalid times and unexpected
      metadata. Reject all without changing current saved state or draft.
- [ ] Try wrong video ID and wrong duration. Both must reject. Reopen the same clip using
      its original exported ID and exact duration; verify restore works after confirmation.
      ID/duration comparison is not cryptographic matching: verify content yourself.
- [ ] Replace video with saved annotations and an unsaved draft. Cancel and preserve work,
      then confirm and verify all prior video annotations/captures/form fields reset.
- [ ] Select an unreadable, empty or unsupported video. Check useful errors, disabled
      controls and subsequent recovery with a supported clip.
- [ ] Replace video during a slow JSON read, or select two JSON files quickly. Stale reads
      must not apply to a different clip or supersede the latest selection.
- [ ] Navigate controls by keyboard, check visible focus and readable validation messages.
      Test leaving/reloading after edits: the native warning depends on browser interaction
      rules. Save before leaving; no automatic storage is provided.
- [ ] Record any failures/limitations and pending human review. Do not declare the full
      manual workflow passed when only automated synthetic checks ran.

## Results record

| Check group | Status: PASS / FAIL / NOT RUN | Actual evidence / limitation |
| --- | --- | --- |
| Fixture and schema automation | NOT RUN | Fill from actual run |
| Native playback automation | NOT RUN | Fill from actual run |
| Annotation/sorting/ID automation | NOT RUN | Fill from actual run |
| JSON round-trip automation | NOT RUN | Fill from actual run |
| Actual file picker and disk download | NOT RUN | Human/OS workflow |
| Full manual smoke / keyboard / offline | NOT RUN | Record steps actually performed |
| Authorized real-video annotation / human review | NOT RUN | Explicitly outstanding until performed |

Record actual results in the PR or a dated local run record. Do not commit private media,
generated annotations, paths, credentials or personal review data. A partial run must retain
its NOT RUN rows; copying this checklist does not turn them into completed checks.
