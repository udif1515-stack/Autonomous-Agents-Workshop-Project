"use strict";

// Focused browser file workflow checks. Synthetic media/JSON only, never real work.
globalThis.runAnnotationFileTests = async () => {
  const checks = [];
  const check = (name, ok) => { if (!ok) throw new Error("FAIL: " + name); checks.push(name); };
  const waitFor = async (predicate, label) => {
    const start = performance.now();
    while (!predicate()) {
      if (performance.now() - start > 10000) throw new Error("Timeout: " + label);
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  };
  const snapshot = () => AnnotatorShots.getDocument();
  const videoPicker = document.getElementById("video-file");
  const jsonPicker = document.getElementById("restore-events");
  const clipId = document.getElementById("video-id");
  const exportButton = document.getElementById("export-events");
  const fileStatus = document.getElementById("file-status");
  function select(picker, file) {
    const transfer = new DataTransfer();
    transfer.items.add(file); picker.files = transfer.files; picker.dispatchEvent(new Event("change"));
  }
  function add(start, release, end, player, outcome) {
    document.getElementById("player-id").value = player;
    document.getElementById("shot-outcome").value = outcome;
    for (const [key, value] of Object.entries({start, release, end})) document.getElementById("shot-" + key).value = String(value);
    document.getElementById("shot-form").dispatchEvent(new Event("input"));
    document.getElementById("shot-form").requestSubmit();
  }
  const originalConfirm = window.confirm;
  const originalClick = HTMLAnchorElement.prototype.click;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const blobs = new Map();
  const revoked = [];
  let download = null;
  URL.createObjectURL = blob => { const url = originalCreate.call(URL, blob); blobs.set(url, blob); return url; };
  URL.revokeObjectURL = url => { revoked.push(url); originalRevoke.call(URL, url); };
  HTMLAnchorElement.prototype.click = function () { download = { href: this.href, filename: this.download }; };
  window.confirm = () => true;
  try {
    check("export and restore gated before metadata", exportButton.disabled && jsonPicker.disabled && snapshot() === null);
    const canvas = document.createElement("canvas");
    canvas.width = 160; canvas.height = 90;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(10);
    const mime = ["video/mp4;codecs=avc1.42E01E", "video/mp4"].find(t => MediaRecorder.isTypeSupported(t));
    if (!mime) throw new Error("Synthetic MP4 recording unavailable");
    const recorder = new MediaRecorder(stream, {mimeType: mime});
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const stopped = new Promise((resolve, reject) => { recorder.onstop = resolve; recorder.onerror = reject; });
    let frame = 0;
    const paint = () => { ctx.fillStyle = frame++ % 2 ? "#cb741a" : "#164967"; ctx.fillRect(0, 0, 160, 90); };
    paint(); recorder.start();
    const timer = setInterval(paint, 100);
    await new Promise(resolve => setTimeout(resolve, 2200));
    recorder.stop(); await stopped; clearInterval(timer); stream.getTracks().forEach(track => track.stop());
    const video = new File(chunks, "synthetic-do-not-export-filename.mp4", {type: "video/mp4"});
    clipId.value = "synthetic-restore-clip";
    select(videoPicker, video);
    await waitFor(() => snapshot() !== null, "clip metadata");
    check("reusable clip ID retained", snapshot().video.id === "synthetic-restore-clip");
    check("file controls enabled", !exportButton.disabled && !jsonPicker.disabled);
    add(0, 0.2, 0.5, "", "unknown");
    add(0.4, 0.7, 1.1, "synthetic-שחקן", "made");
    add(0.8, 1.2, 1.5, "synthetic-player-2", "missed");
    check("three saved synthetic events", snapshot().events.length === 3);
    const original = snapshot();
    const originalText = JSON.stringify(original);
    const blob = AnnotationFiles.createExportBlob();
    const text = await blob.text();
    check("UTF-8 JSON Blob", blob.type === "application/json;charset=utf-8" && text.includes("שחקן"));
    check("export round trip preserves all schema data", JSON.stringify(JSON.parse(text)) === originalText);
    const data = JSON.parse(text);
    check("unknown values preserved", data.events[0].player_id === null && data.events[0].outcome === "unknown");
    check("export schema-only fields", Object.keys(data).sort().join(",") === "events,schema_version,video" &&
      Object.keys(data.video).sort().join(",") === "duration_seconds,id");
    check("no filename paths video bytes or credential metadata collected",
      !text.includes(video.name) && !text.includes("blob:") && !text.includes("fakepath") &&
      !text.includes("password") && !text.includes("credentials"));
    exportButton.click();
    check("download requested as events.json from object URL", download?.filename === "events.json" && download.href.startsWith("blob:"));
    check("download Blob equals saved document", await blobs.get(download.href).text() === text);
    const exportUrl = download.href;
    await waitFor(() => revoked.includes(exportUrl), "download URL revocation");
    check("download object URL released", revoked.includes(exportUrl));
    const player = document.getElementById("player-id");
    player.value = "keep-this-unsaved-draft";
    document.getElementById("shot-form").dispatchEvent(new Event("input"));
    let prompts = 0;
    window.confirm = () => { prompts += 1; return true; };
    function rejected(name, value) {
      const result = AnnotationFiles.restoreText(value);
      check(name, !result.restored && result.errors.length > 0 && JSON.stringify(snapshot()) === originalText &&
        player.value === "keep-this-unsaved-draft");
    }
    rejected("malformed JSON leaves saved data and draft intact", "{broken");
    rejected("unsupported version rejected", text.replace('"1.0"', '"2.0"'));
    const duplicate = structuredClone(original); duplicate.events.push({...duplicate.events[0]});
    rejected("duplicate IDs rejected", JSON.stringify(duplicate));
    const badTime = structuredClone(original); badTime.events[0].end_time = 999;
    rejected("invalid timestamps rejected", JSON.stringify(badTime));
    const wrongId = structuredClone(original); wrongId.video.id = "different";
    rejected("video ID mismatch rejected", JSON.stringify(wrongId));
    const wrongDuration = structuredClone(original); wrongDuration.video.duration_seconds += 1;
    rejected("duration mismatch rejected", JSON.stringify(wrongDuration));
    const extra = structuredClone(original); extra.video.private_path = "synthetic-extra";
    rejected("extra private metadata rejected", JSON.stringify(extra));
    const pathId = structuredClone(original); pathId.events[0].player_id = "/synthetic/private/path";
    rejected("absolute path identifiers rejected", JSON.stringify(pathId));
    check("invalid input never prompts", prompts === 0);
    window.confirm = () => { prompts += 1; return false; };
    const cancelled = AnnotationFiles.restoreText(text);
    check("valid restore requires explicit confirmation", prompts === 1 && cancelled.cancelled && JSON.stringify(snapshot()) === originalText &&
      player.value === "keep-this-unsaved-draft");
    window.confirm = () => true;
    const changed = structuredClone(original); changed.events[0].outcome = "made";
    const restored = AnnotationFiles.restoreText(JSON.stringify(changed));
    check("confirmed replacement applies new labels", restored.restored && snapshot().events[0].outcome === "made");
    check("confirmation clears prior draft", player.value === "");
    select(jsonPicker, new File([text], "synthetic-events.json", {type: "application/json"}));
    await waitFor(() => fileStatus.textContent.startsWith("Annotations restored"), "file picker restore");
    check("local File.text restore preserves original IDs outcomes and times", JSON.stringify(snapshot()) === originalText);
    clipId.value = "wrong-clip";
    select(videoPicker, video);
    await waitFor(() => snapshot()?.video.id === "wrong-clip", "different clip label");
    check("wrong selected clip blocks restore", !AnnotationFiles.restoreText(text).restored && snapshot().events.length === 0);
    clipId.value = original.video.id;
    select(videoPicker, video);
    await waitFor(() => snapshot()?.video.id === original.video.id, "reopen same local video");
    check("reopen with original ID and duration can restore", AnnotationFiles.restoreText(text).restored && JSON.stringify(snapshot()) === originalText);
    const beforeUnsafeId = JSON.stringify(snapshot());
    clipId.value = "/synthetic/path";
    select(videoPicker, video);
    check("unsafe clip ID leaves current work intact", JSON.stringify(snapshot()) === beforeUnsafeId);
    clipId.value = original.video.id;
    const delayed = new File([text], "synthetic-delayed.json", {type: "application/json"});
    Object.defineProperty(delayed, "text", {value: () => new Promise(resolve => setTimeout(() => resolve(text), 200))});
    select(jsonPicker, delayed);
    select(videoPicker, video);
    await waitFor(() => fileStatus.textContent.includes("video changed"), "stale video read");
    check("video change during read does not replace annotations", snapshot()?.events.length === 0);
    const first = new File([text], "synthetic-old-request.json", {type: "application/json"});
    Object.defineProperty(first, "text", {value: () => new Promise(resolve => setTimeout(() => resolve(text), 150))});
    select(jsonPicker, first);
    select(jsonPicker, new File(["bad"], "synthetic-new-request.json"));
    await waitFor(() => fileStatus.textContent.startsWith("Restore rejected"), "latest read result");
    await new Promise(resolve => setTimeout(resolve, 200));
    check("latest JSON selection supersedes older read", fileStatus.textContent.startsWith("Restore rejected") && snapshot().events.length === 0);
    const unreadable = new File(["synthetic"], "synthetic-unreadable.json");
    Object.defineProperty(unreadable, "text", {value: () => Promise.reject(new Error("synthetic read failure"))});
    select(jsonPicker, unreadable);
    await waitFor(() => fileStatus.textContent.includes("could not be read"), "read failure");
    check("file read failure preserves state", snapshot().events.length === 0);
    clipId.value = "";
    select(videoPicker, new File([], "synthetic-empty.mp4", {type: "video/mp4"}));
    check("video removal disables file actions", snapshot() === null && exportButton.disabled && jsonPicker.disabled);
    return {passed: checks.length, failed: 0, checks, fixtureBytes: video.size};
  } finally {
    window.confirm = originalConfirm;
    HTMLAnchorElement.prototype.click = originalClick;
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  }
};
