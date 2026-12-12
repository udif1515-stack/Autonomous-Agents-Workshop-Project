# Autonomous-Agents-Workshop-Project
Multi-Agent AI system for basketball player tracking, game analysis, and automatic personalized highlight generation using computer vision.

## Offline manual annotator foundation

Open `tools/annotator/index.html` directly in a modern browser (for example Chrome, Edge or Firefox). No server, package installation, build step or internet connection is required. Keep all files in `tools/annotator/` together.

The page currently shows the local workspace and its privacy rules. A ready status confirms JavaScript loaded. It now loads local browser-supported video and captures start/release/end timestamps. It also creates, edits and deletes manual shot annotations in memory. Annotation export is a separate follow-up issue. It performs no network requests, uploads or persistent storage.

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
subject to browser interaction requirements. Reopening the page does not restore work.

Follow-up event editing can use `AnnotatorPlayback.getVideoMetadata()`,
`getCapturedTimes()`, `setAnnotationsPresent(boolean)` and the
`annotator:video-change` document event (detail is null during reset/error or local
video metadata when ready). IDs are session-local random labels, not names or hashes.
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
dirty hook. Browser unload warnings depend on browser interaction rules. Do not close
the page if you need these annotations: export/restore is not implemented yet.
Human annotations are not independently verified truth, and no human review is implied.

`AnnotatorShots.getDocument()` returns a detached schema document snapshot or null
when no video is ready. This is for inspection and later export, not persistent storage.
The focused `annotations.test.js` browser suite runs after events.js, app.js and
annotations.js on a fresh local page; call `await runAnnotationTests()`. It replaces
the workspace with synthetic in-memory media and stubs confirmation choices. Never run
it with real footage or annotations you need to keep.
