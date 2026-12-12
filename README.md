# Autonomous-Agents-Workshop-Project
Multi-Agent AI system for basketball player tracking, game analysis, and automatic personalized highlight generation using computer vision.

## Offline manual annotator foundation

Open `tools/annotator/index.html` directly in a modern browser (for example Chrome, Edge or Firefox). No server, package installation, build step or internet connection is required. Keep all files in `tools/annotator/` together.

The page currently shows the local workspace and its privacy rules. A ready status confirms JavaScript loaded. It now loads local browser-supported video and captures start/release/end timestamps. It also creates, edits and deletes manual shot annotations in memory. Saved annotations can be exported and restored as validated JSON. It performs no network requests, uploads or automatic browser storage.

### Privacy and development rules

- Use plain HTML, CSS, JavaScript and browser APIs only. No dependencies, remote assets, analytics, models, or OpenHoopVision code/weights.
- Keep participant footage, identities, generated annotations, credentials and model artifacts outside the public repository. Use authorized footage locally only. `.gitignore` provides common safeguards, but inspect staged files before every commit; ignore rules do not protect already tracked files or every possible filename.
- Keep local media in `private-videos/` and generated output in `annotations/` or `generated-annotations/` (all ignored). Never commit absolute private paths or secrets.
- Clearly label synthetic fixtures and keep them under a `fixtures/` directory; synthetic fixture files remain trackable. Never place real footage or secrets there.
- Annotations are human labels, not independently verified truth. Do not imply automated detection or completed human review.
- Keep repository documentation and every new or updated PDF in English. Preserve existing unrelated files.
- Read [AGENTS.md](AGENTS.md) before changes. Report actual checks and distinguish passed, failed and not-run verification.

### Foundation smoke check

1. Open `tools/annotator/index.html` from disk. Confirm the heading and the green “Local interface ready” status appear.
2. Expand “Privacy and scope” and confirm the rules are readable. Navigate using the keyboard.
3. Disconnect from the internet and reload: the same page should work. Optionally inspect browser developer tools for failed resource loads or unexpected requests.

No automated project checks or package configuration existed at the start of issue #8. Record the exact browser and checks actually used in the pull request; do not treat this checklist as proof it ran. Real-video and annotation workflows require later implementation and testing.

### Shot event schema

The reusable version 1.0 model and validator are in `tools/annotator/events.js`.
See [schema and example checks](tools/annotator/SCHEMA.md) for fields, uncertainty rules and usage.
The shot form uses this validator before saving every addition or edit.

### Local video and timestamp capture

Choose an authorized local video using the file picker. The tool uses an in-memory
object URL and native video controls; no video is uploaded or persisted. A finite,
positive duration must load before playback/capture controls become available.
Support depends on both the container and codec; an MP4 extension alone is no guarantee.

Pause or seek, then use Capture start / release / end. Captures retain the actual
`video.currentTime` number in seconds (the live clock is rounded for display only).
Replacing a video resets all captures and revokes its old object URL. Cancel the
confirmation to retain work; selecting the same file again is supported. Captures and
later unsaved annotations also trigger the browser's standard leave-page warning,
subject to browser interaction requirements. Reopening the page does not automatically restore work; load the same clip with its original ID and restore saved JSON.

Follow-up event editing can use `AnnotatorPlayback.getVideoMetadata()`,
`getCapturedTimes()`, `setAnnotationsPresent(boolean)` and the
`annotator:video-change` document event (detail is null during reset/error or local
video metadata when ready). IDs default to random local labels; an optional explicit clip ID supports restoring across sessions. Neither is a content hash.
Never mix annotations between video-change events.

Playback verification: select a supported local MP4, seek and compare each capture
with currentTime; verify controls are disabled before metadata and while seeking.
Try unreadable/empty/unsupported media; replace after capture and test both cancel
and confirm. Real footage must stay local and must not be added to the repository.

The focused browser checks in `tools/annotator/playback.test.js` create a short synthetic
H.264 MP4 in memory using Canvas/MediaRecorder (a supporting browser is required).
On the local annotator page, load that file as a classic script after app.js, then call
`await runPlaybackTests()` in the browser developer console. For example:

```javascript
const checks = document.createElement("script");
checks.src = "playback.test.js";
checks.onload = async () => console.log(await runPlaybackTests());
document.head.append(checks);
```

Run checks on a fresh page with no real footage or annotations: they replace/reset the
workspace. They exercise native decoding, seek and playback; confirmation accept/cancel
branches use a stub, and the unload guard uses a synthetic event. They do not constitute
human review or testing of real footage or the operating-system file dialog.

### Manual shot form and event list

After video metadata loads, use the shot form below playback. Capture buttons fill the
corresponding form timestamp with actual playback seconds; the three fields can also
be entered directly. Blank/whitespace-only player ID means unknown; outcome defaults to
unknown. Invalid, missing, negative, out-of-order or beyond-duration times display schema
errors and leave saved annotations intact. Overlapping shots are allowed.

Add shot saves an event with a random stable ID, manual source and pending verification.
The list is sorted by release time, then start time and ID. Edit loads saved fields;
Save edits keeps the same ID and asks before replacing saved values. Delete asks before
removing the selected event. Starting another edit or clearing a changed form asks
before discarding the draft. IDs are never renumbered or reused after deletion.
Player text is rendered with textContent; no user text is interpreted as markup.

All events, unsaved form changes and video state remain in memory. A confirmed video
replacement clears the event list/form; cancelling retains them. Unsaved drafts and
saved events participate in the replacement and leave-page warning through the playback
dirty hook. Browser unload warnings depend on browser interaction rules. Export saved events before closing the page if you need to keep them.
Human annotations are not independently verified truth, and no human review is implied.

`AnnotatorShots.getDocument()` returns a detached schema document snapshot or null
when no video is ready. This is a detached snapshot for inspection/export, not automatic persistent storage.
The focused `annotations.test.js` browser suite runs after events.js, app.js and
annotations.js on a fresh local page; call `await runAnnotationTests()`. It replaces
the workspace with synthetic in-memory media and stubs confirmation choices. Never run
it with real footage or annotations you need to keep.

### Export and restore JSON

1. Save all draft changes, then choose **Export saved events.json**. The browser is
   asked to download a UTF-8 schema 1.0 document using a Blob/object URL. No video bytes,
   filenames, filesystem paths, credentials or hidden browser data are collected.
   Export includes the local IDs and human labels you supplied: never put secrets or
   personal information in them. Absolute path/file-URL identifiers are rejected.
2. Keep the JSON locally, outside Git. The export does not include unsaved form edits.
3. To resume after reopening, inspect video.id in the saved JSON and enter that exact
   local clip ID in **Clip ID for the next selection**, then choose the same authorized
   local video. If left blank, each video selection receives a fresh random ID.
   Explicit IDs use 1–80 letters, digits, underscores or hyphens. The loaded ID is shown.
4. Choose **Restore a local annotation JSON document**. Parsing, schema/privacy checks,
   clip ID and exact numeric duration comparison happen before an explicit replacement
   confirmation. Confirming replaces all saved events and the draft; cancelling keeps
   them. Invalid JSON/version/fields/times/IDs or a video mismatch leaves state intact.

IDs and duration are labels/metadata, not cryptographic matching or proof of content:
a different video with the same ID/duration can pass. Verify the clip locally yourself.
Changing decoder/transcoding may change duration and prevent restore. No filename/path
or automatic ID adoption from untrusted JSON is used. For older random-ID exports,
reuse the exported ID explicitly. Annotation labels still remain manual and pending.

File reading is local. If video selection changes during an asynchronous read, that
restore is rejected; a later file selection supersedes an earlier read. Download object
URLs are released after the browser has time to consume them and on page exit.
Downloads require the browser's usual save handling; this tool does not prove that a
file was written to disk. Export does not disable the leave-page warning.

`AnnotationFiles.createExportBlob()` builds the same validated Blob used by the
download button. `restoreText(text)` performs the same parse/validation/match/confirmation
path used by the file picker. The focused `annotation-files.test.js` browser checks
run on a fresh local workspace, using synthetic media only; load after the application
and call `await runAnnotationFileTests()`. They replace workspace data and stub
confirmation/download activation, and must not be run with work you need to keep.

### Offline test page and manual smoke checklist

Open [tools/annotator/tests.html](tools/annotator/tests.html) directly from disk and click
**Run offline synthetic checks**. It loads the real local application modules and existing
suites, plus clearly labeled valid/invalid fixtures, with no dependencies, server or network.
Results distinguish PASS, FAIL and NOT RUN; reload for a clean rerun and keep the tab visible.
The test workspace is disposable and must never contain real footage or work to preserve.

See [SMOKE-CHECKLIST.md](tools/annotator/SMOKE-CHECKLIST.md) for the separate end-to-end
manual workflow, malformed-input/video-replacement checks and an honest results template.
Synthetic checks do not establish real-video testing, disk download or human review.

### First team annotation and baseline protocol

Follow [ANNOTATION-GUIDE.md](tools/annotator/ANNOTATION-GUIDE.md) for an authorized local
60–90 second clip, shot/release/outcome/identity rules, independent review and a proposed
one-to-one temporal evaluation protocol. Its [worked example](tools/annotator/fixtures/annotation-protocol-example.json)
is explicitly fictional; it is not a measured system result or an importable annotation envelope.
Real footage stays local. Human annotation, review and real-clip demo remain outstanding
until the team performs and records them.
