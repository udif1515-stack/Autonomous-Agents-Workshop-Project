# Autonomous-Agents-Workshop-Project
Multi-Agent AI system for basketball player tracking, game analysis, and automatic personalized highlight generation using computer vision.

## Offline manual annotator foundation

Open `tools/annotator/index.html` directly in a modern browser (for example Chrome, Edge or Firefox). No server, package installation, build step or internet connection is required. Keep `index.html`, `styles.css` and `app.js` together.

The page currently shows the local workspace and its privacy rules. A ready status confirms JavaScript loaded. It now loads local browser-supported video and captures start/release/end timestamps. Event editing and annotation export are separate follow-up issues. It performs no network requests, uploads or persistent storage.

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
The UI does not yet edit events; this module is ready for the later annotation workflow.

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
