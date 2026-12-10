# Repository instructions

## Scope and workflow

- Read the selected issue, acceptance criteria, dependencies and execution rules before editing. Work on exactly that issue; preserve unrelated files and changes.
- Verify dependencies are implemented, checked and present on the default branch. Resume an existing issue branch or pull request when present.
- Reference the issue number in commits. Document changed files, verification commands/actions, actual results and limitations in the pull request.
- Do not close or merge incomplete work. Mark checks as passed, failed or not run; never claim browser, human review or real-video tests without performing them.
- If permissions, required input or a runtime block verification, document the precise blocker; do not bypass restrictions or install packages.

## Offline annotator

- Keep the manual tool in `tools/annotator/`, using plain HTML, CSS, JavaScript and browser APIs. It must open directly from disk without a build or server.
- No external dependencies, network requests, remote resources, telemetry, models or OpenHoopVision code/weights. Do not install packages.
- Never commit private footage, personal datasets, generated annotations, credentials, secrets or model artifacts. Inspect the staged diff; `.gitignore` is only a safeguard.
- Keep authorized footage local in ignored `private-videos/`; use ignored `annotations/` or `generated-annotations/` for output. Synthetic test fixtures must be clearly labeled, safe to publish and trackable under `fixtures/`.
- Render user/imported text safely with `textContent`, never execute it. Do not persist private data or upload it.
- Human annotations are not independently verified truth. Preserve uncertainty and distinguish proposed features from working behavior.

## Documentation and verification

- Write documentation and all new or updated PDFs in English. Preserve unrelated existing documents.
- No project test/build configuration exists for the foundation. Open `tools/annotator/index.html` in a browser and follow the README smoke checklist when changing the entry point; report which steps actually ran.
- Add relevant dependency-free checks as functionality is introduced. Never add real footage to tests.
