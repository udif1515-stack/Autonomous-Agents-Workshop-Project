# Shot evaluation input contract 1.0

Use one JSON bundle per source video and frozen evaluation window. From the repository root, run
`node tools/evaluation/contract.cjs INPUT.json`. Exit 0 means the bundle is structurally
valid. A parse, read or validation error exits 1 and invalidates the whole run, even if
the offending event falls outside the scoring window. Validation reads the file locally.
Matching and metrics belong to the subsequent evaluator.

The [complete fictional input](fixtures/synthetic-clip.json) shows all required fields.
The [invalid example](fixtures/synthetic-invalid-video.json) pairs different source video IDs.
Both are hand-written examples without footage, human review or detector output.

| Field | Rule |
| --- | --- |
| `contract_version` | String `"1.0"`. Use the exact fields in the example at every level. |
| `reference` | Unmodified [manual schema 1.0](../annotator/SCHEMA.md) document. Its video establishes the canonical timeline from time zero to its duration. Reference times use this clock. Keep manual/pending and all unknown labels. |
| `reference_version` | Nonblank opaque version identifying the frozen reference. Keep review notes privately. |
| `window` | Two finite seconds defining the nonempty scoring window [start, end) within the reference video. |
| `exclusions` | Ordered array of nonempty, disjoint half-open intervals inside the window, each with a nonblank reason. Use an empty array for none. Adjacent masks are valid. |
| `tolerance_seconds` | Explicit finite nonnegative tolerance for inclusive release-time matching. Use 1 second by default. |
| `roster` | Array of unique nonblank opaque local IDs. Every known reference player must be in it. |
| `predictions` | One producer's prediction set. Record nonblank `producer` and `run_version` identifying the system and its version/configuration. Record the reference source ID as `video_id`. Confirm the underlying video and offset privately. IDs alone cannot establish content or permission. |

For **full-video** predictions set `timeline` to `"full-video"`, `offset_seconds` to zero
and `duration_seconds` to the reference video duration. Release times are already absolute.
For **clip-relative** predictions use `"clip-relative"`, the clip's duration and the known
absolute time of its first frame. Add the offset to each prediction release exactly once.
The clip must fit inside the source video and cover the entire frozen window. Reject an
unknown offset or insufficient coverage. If the reference itself describes a standalone
clip, that clip may serve as the source at zero when both inputs identify the same clip.

Each prediction event has a nonblank, case-sensitive `event_id`, unique among predictions,
a finite `release_time` in [0, prediction duration], a `player_id` and an `outcome`
(`made`, `missed` or `unknown`). Empty event arrays and coincident releases are valid.
The `player_map` object maps each known producer player ID to a shared roster ID,
including an explicit identity mapping when the IDs already agree. An adapter should
emit null for an unsupported identity and unknown for an unsupported outcome.
Reject missing fields and unmapped non-null IDs. Never infer labels from reference events.

Freeze the window, masks, roster mapping and tolerance before comparing predictions.
For both inputs keep releases with start ≤ canonical release < end and remove releases
in any mask using the same half-open rule. Keep unknown labels for event detection.
In the valid fixture, 7.25 clip seconds becomes 42.25 source seconds and track-a maps
to local-1. The second release becomes 50 and falls at the included start of the mask.
See the [annotation protocol](../annotator/ANNOTATION-GUIDE.md) for review and scoring rules.
Keep real bundles in ignored local annotation directories. Only fictional examples belong
under fixtures. Run the synthetic contract checks with `node --test tools/evaluation/contract.test.cjs`.
