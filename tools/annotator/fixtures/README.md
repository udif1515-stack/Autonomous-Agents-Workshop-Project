# Synthetic annotation fixtures

Every document in synthetic-documents.js is fictional and safe to publish. No real video,
identities, paths, credentials or model outputs are included. The valid document has three
unique IDs, overlap, all outcomes and a null player; its array is intentionally unsorted.
Invalid variants cover schema versions, duplicate IDs, invalid timestamps/types, missing
or blank identity, unsupported outcome/verification, extra fields and a null root.
Malformed JSON strings exercise parse failure.

These are schema fixtures with a fictional 10-second clip label. They are not evidence of
a real clip, reviewed truth or a matching native-media file. The browser integration suites
generate their own short synthetic MP4s in memory and test actual media/restore behavior.

The browser loads this dependency-free classic script directly from disk. Use JSON.stringify
on a cloned fixture for manual malformed/valid-input experiments; keep generated files in an
ignored annotations directory. Do not put real footage, private identifiers or secrets here.
