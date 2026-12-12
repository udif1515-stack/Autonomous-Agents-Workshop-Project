"use strict";

// Browser integration checks; only synthetic in-memory media, no imports or persistence.
globalThis.runAnnotationTests = async () => {
  const passed = [];
  const check = (name, ok) => { if (!ok) throw new Error("FAIL: " + name); passed.push(name); };
  const waitFor = async (condition, label) => {
    const start = performance.now();
    while (!condition()) {
      if (performance.now() - start > 10000) throw new Error("Timeout: " + label);
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  };
  const picker = document.getElementById("video-file");
  const form = document.getElementById("shot-form");
  const player = document.getElementById("player-id");
  const outcome = document.getElementById("shot-outcome");
  const list = document.getElementById("event-list");
  const errors = document.getElementById("shot-errors");
  const fields = document.getElementById("shot-fields");
  const video = document.getElementById("video");
  const snapshot = () => globalThis.AnnotatorShots.getDocument();
  const rows = () => Array.from(list.children);
  const values = (start, release, end, id = "", result = "unknown") => {
    player.value = id; outcome.value = result;
    for (const [key, value] of Object.entries({ start, release, end })) {
      document.getElementById("shot-" + key).value = String(value);
    }
    form.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const submit = () => form.requestSubmit();
  const select = file => {
    const transfer = new DataTransfer(); transfer.items.add(file);
    picker.files = transfer.files; picker.dispatchEvent(new Event("change"));
  };
  const nativeConfirm = window.confirm;
  window.confirm = () => true;
  try {
    check("form disabled before video metadata", fields.disabled && snapshot() === null);
    const canvas = document.createElement("canvas");
    canvas.width = 160; canvas.height = 90;
    const context = canvas.getContext("2d");
    const stream = canvas.captureStream(10);
    const mime = ["video/mp4;codecs=avc1.42E01E", "video/mp4"].find(t => MediaRecorder.isTypeSupported(t));
    if (!mime) throw new Error("MP4 recorder unavailable");
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const stopped = new Promise((resolve, reject) => { recorder.onstop = resolve; recorder.onerror = reject; });
    let frame = 0;
    const paint = () => { context.fillStyle = frame++ % 2 ? "#dc771b" : "#214558"; context.fillRect(0, 0, 160, 90); };
    paint(); recorder.start();
    const timer = setInterval(paint, 100);
    await new Promise(resolve => setTimeout(resolve, 2200));
    recorder.stop(); await stopped; clearInterval(timer); stream.getTracks().forEach(track => track.stop());
    const file = new File(chunks, "synthetic-annotations.mp4", { type: "video/mp4" });
    select(file);
    await waitFor(() => snapshot() !== null, "synthetic video metadata");
    check("form enabled with schema metadata", !fields.disabled && snapshot().schema_version === "1.0");
    check("video metadata matches playback", snapshot().video.id === AnnotatorPlayback.getVideoMetadata().id);
    video.currentTime = 0.4;
    await waitFor(() => !video.seeking && Math.abs(video.currentTime - 0.4) < 0.01, "capture seek");
    document.querySelector('[data-capture="release"]').click();
    check("playback capture fills actual form time", Number(document.getElementById("shot-release").value) === video.currentTime);
    values(0.9, 1, 1.5);
    submit();
    check("create unknown shot", snapshot().events.length === 1);
    const lateId = snapshot().events[0].event_id;
    check("unknown identity and outcome preserved", snapshot().events[0].player_id === null && snapshot().events[0].outcome === "unknown");
    check("manual pending labels", snapshot().events[0].source === "manual" && snapshot().events[0].verification_status === "pending");
    values(0, 0.5, 1.2, "local-player", "missed");
    submit();
    const earlyId = snapshot().events[0].event_id;
    check("overlap allowed and unique IDs", snapshot().events.length === 2 && earlyId !== lateId);
    check("model and list sorted by release time", snapshot().events[0].release_time === 0.5 && rows()[0].dataset.eventId === earlyId);
    const stable = JSON.stringify(snapshot());
    for (const [name, start, release, end] of [
      ["negative time", -1, 0.5, 1], ["reversed time", 1, 0.5, 1.5],
      ["beyond duration", 0, 1, 999], ["missing time", "", 1, 1.5]
    ]) {
      values(start, release, end); submit();
      check(name + " rejected without state change", errors.children.length > 0 && JSON.stringify(snapshot()) === stable);
    }
    document.getElementById("cancel-shot").click();
    rows().find(row => row.dataset.eventId === earlyId).querySelector("button").click();
    check("edit populates form", player.value === "local-player" && outcome.value === "missed");
    values(0, 0.3, 1.1, "edited-player", "made");
    window.confirm = () => false; submit();
    check("cancel overwrite retains saved event", JSON.stringify(snapshot()) === stable);
    window.confirm = () => true; submit();
    check("edit keeps stable ID and saves changes", snapshot().events[0].event_id === earlyId && snapshot().events[0].outcome === "made");
    const detached = snapshot(); detached.events[0].player_id = "external mutation";
    check("inspection snapshot detached", snapshot().events[0].player_id === "edited-player");
    const payload = "<img src=x onerror=globalThis.__annotationInjection=true>";
    globalThis.__annotationInjection = false;
    rows()[0].querySelector("button").click();
    values(0, 0.2, 1.1, payload, "unknown"); submit();
    check("player payload displayed as text", list.textContent.includes(payload) && list.querySelector("img") === null);
    check("player payload not executed", globalThis.__annotationInjection === false);
    const beforeDelete = JSON.stringify(snapshot());
    window.confirm = () => false;
    rows()[0].querySelectorAll("button")[1].click();
    check("cancel delete preserves events", JSON.stringify(snapshot()) === beforeDelete);
    window.confirm = () => true;
    rows()[0].querySelectorAll("button")[1].click();
    check("delete removes selected event only", snapshot().events.length === 1 && snapshot().events[0].event_id === lateId);
    values(0, 0.1, 0.8); submit();
    check("new event ID never renumbers survivor", snapshot().events.some(event => event.event_id === lateId) &&
      !snapshot().events.some(event => event.event_id === earlyId));
    const beforeReplace = JSON.stringify(snapshot());
    window.confirm = () => false; select(file);
    check("cancel video replacement preserves annotations", JSON.stringify(snapshot()) === beforeReplace);
    window.confirm = () => true; select(file);
    check("replacement clears annotations immediately", snapshot() === null && fields.disabled && rows().length === 0);
    await waitFor(() => snapshot() !== null, "replacement ready");
    check("new video starts empty", snapshot().events.length === 0 && player.value === "");
    values(0, 0.5, 1, "unsaved-draft");
    window.confirm = () => false; select(file);
    check("unsaved draft prevents silent video replacement", player.value === "unsaved-draft" && snapshot() !== null);
    document.getElementById("cancel-shot").click();
    check("cancel clearing draft preserves form", player.value === "unsaved-draft");
    window.confirm = () => true;
    document.getElementById("cancel-shot").click();
    check("confirmed clear resets draft", player.value === "" && errors.children.length === 0);
    values(0, 0.5, 1); submit();
    rows()[0].querySelector("button").click();
    values(0, 2, 1);
    const beforeBadEdit = JSON.stringify(snapshot()); submit();
    check("invalid edit cannot corrupt saved data", JSON.stringify(snapshot()) === beforeBadEdit && errors.children.length > 0);
    select(new File([], "synthetic-empty.mp4", { type: "video/mp4" }));
    check("no annotations survive video removal/error", snapshot() === null && rows().length === 0 && fields.disabled);
    return { passed: passed.length, failed: 0, checks: passed, fixtureBytes: file.size };
  } finally {
    window.confirm = nativeConfirm;
  }
};
