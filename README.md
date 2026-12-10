# Autonomous-Agents-Workshop-Project
Multi-Agent AI system for basketball player tracking, game analysis, and automatic personalized highlight generation using computer vision.

## Offline manual annotator foundation

Open `tools/annotator/index.html` directly in a modern browser (for example Chrome, Edge or Firefox). No server, package installation, build step or internet connection is required. Keep `index.html`, `styles.css` and `app.js` together.

The page currently shows the local workspace and its privacy rules. A ready status confirms JavaScript loaded. This foundation does not yet load video, capture timestamps, edit events or export annotations; these are separate follow-up issues. It performs no network requests, uploads or persistent storage.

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
