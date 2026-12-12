"use strict";

(() => {
  const shots = globalThis.AnnotatorShots;
  const schema = globalThis.ShotEvents;
  const exportButton = document.getElementById("export-events");
  const picker = document.getElementById("restore-events");
  const status = document.getElementById("file-status");
  let videoEpoch = 0;
  let request = 0;
  const downloadUrls = new Set();

  function checkDocument(data) {
    const result = schema.validateDocument(data);
    if (!result.valid) return result.errors;
    // No filesystem metadata belongs in local identifiers.
    const ids = [data.video.id, ...data.events.flatMap(event => [event.event_id, event.player_id])];
    if (ids.some(id => typeof id === "string" && (/^(?:[A-Za-z]:[\\/]|[\\/])/.test(id) || /^file:/i.test(id)))) {
      return ["Use local identifiers, not absolute paths or file URLs."];
    }
    return [];
  }
  function createExportBlob() {
    const data = shots.getDocument();
    if (data === null) throw new Error("Load a local video before exporting.");
    const errors = checkDocument(data);
    if (errors.length) throw new Error(errors.join("; "));
    // The validated schema contains only video ID/duration and saved event labels.
    return new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  }
  function restoreText(text) {
    let candidate;
    try { candidate = JSON.parse(text); }
    catch { return { restored: false, errors: ["Malformed JSON. Current annotations were kept."] }; }
    const errors = checkDocument(candidate);
    if (errors.length) return { restored: false, errors };
    return shots.restoreDocument(candidate);
  }
  function revoke(url) {
    if (downloadUrls.delete(url)) URL.revokeObjectURL(url);
  }
  exportButton.addEventListener("click", () => {
    let url;
    try {
      url = URL.createObjectURL(createExportBlob());
      downloadUrls.add(url);
      const link = document.createElement("a");
      link.href = url;
      link.download = "events.json";
      document.body.append(link);
      try { link.click(); } finally { link.remove(); }
      status.textContent = "Export requested: events.json contains saved events only. Save any draft before exporting.";
      // Allow the browser to consume the download before releasing its URL.
      setTimeout(() => revoke(url), 1000);
    } catch (error) {
      if (url) revoke(url);
      status.textContent = "Export failed: " + error.message;
    }
  });
  picker.addEventListener("change", async () => {
    const file = picker.files[0];
    picker.value = "";
    if (!file) return;
    const ticket = ++request;
    const epoch = videoEpoch;
    status.textContent = "Reading local annotation JSON…";
    try {
      const text = await file.text();
      if (ticket !== request) return;
      if (epoch !== videoEpoch) {
        status.textContent = "The video changed while reading JSON. No annotations were replaced; select the file again.";
        return;
      }
      const result = restoreText(text);
      status.textContent = result.restored ? "Annotations restored. Human labels remain pending verification." :
        result.cancelled ? "Restore cancelled. Current annotations and draft were kept." :
        "Restore rejected: " + result.errors.join("; ");
    } catch {
      if (ticket === request) status.textContent = "The JSON file could not be read. Current annotations were kept.";
    }
  });
  document.addEventListener("annotator:video-change", () => {
    videoEpoch += 1;
    const ready = shots.getDocument() !== null;
    exportButton.disabled = !ready;
    picker.disabled = !ready;
    status.textContent = ready ? "Export saved events, or restore matching JSON after confirmation." : "Load a local video before export or restore.";
  });
  window.addEventListener("pagehide", () => { for (const url of [...downloadUrls]) revoke(url); });
  globalThis.AnnotationFiles = Object.freeze({ createExportBlob, restoreText });
  exportButton.disabled = true;
  picker.disabled = true;
})();
