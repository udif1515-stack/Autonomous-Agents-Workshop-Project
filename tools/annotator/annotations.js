"use strict";

(() => {
  const playback = globalThis.AnnotatorPlayback;
  const schema = globalThis.ShotEvents;
  const form = document.getElementById("shot-form");
  const fields = document.getElementById("shot-fields");
  const player = document.getElementById("player-id");
  const outcome = document.getElementById("shot-outcome");
  const times = Object.fromEntries(["start", "release", "end"].map(
    key => [key, document.getElementById("shot-" + key)]));
  const errors = document.getElementById("shot-errors");
  const list = document.getElementById("event-list");
  const summary = document.getElementById("event-count");
  const save = document.getElementById("save-shot");
  const mode = document.getElementById("shot-mode");
  let data = null;
  let editingId = null;
  let formDirty = false;

  const syncDirty = () => playback.setAnnotationsPresent(formDirty || Boolean(data?.events.length));
  function showErrors(messages) {
    errors.replaceChildren();
    for (const text of messages) {
      const item = document.createElement("li");
      item.textContent = text;
      errors.append(item);
    }
  }
  function resetForm() {
    form.reset();
    editingId = null;
    formDirty = false;
    mode.textContent = "New shot";
    save.textContent = "Add shot";
    showErrors([]);
    syncDirty();
  }
  function discardDraft() {
    return !formDirty || window.confirm("Discard the unsaved form changes?");
  }
  function render() {
    list.replaceChildren();
    summary.textContent = (data?.events.length || 0) + " shot(s), sorted by release time";
    for (const event of data?.events || []) {
      const row = document.createElement("li");
      row.dataset.eventId = event.event_id;
      const description = document.createElement("p");
      description.textContent = event.event_id + " | player: " + (event.player_id ?? "unknown") +
        " | " + event.outcome + " | start " + event.start_time + " / release " +
        event.release_time + " / end " + event.end_time + " s | manual, pending review";
      row.append(description);
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "Edit";
      edit.setAttribute("aria-label", "Edit shot " + event.event_id);
      edit.addEventListener("click", () => {
        if (!discardDraft()) return;
        editingId = event.event_id;
        player.value = event.player_id ?? "";
        outcome.value = event.outcome;
        for (const key of Object.keys(times)) times[key].value = String(event[key + "_time"]);
        formDirty = false;
        mode.textContent = "Editing shot " + editingId;
        save.textContent = "Save edits";
        showErrors([]);
        syncDirty();
        player.focus();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.setAttribute("aria-label", "Delete shot " + event.event_id);
      remove.addEventListener("click", () => {
        if (!window.confirm("Delete this shot annotation?")) return;
        // If the deleted row is being edited, its draft is also explicitly discarded.
        if (editingId === event.event_id && !discardDraft()) return;
        data.events = data.events.filter(item => item.event_id !== event.event_id);
        if (editingId === event.event_id) resetForm();
        render();
        syncDirty();
      });
      row.append(edit, remove);
      list.append(row);
    }
  }
  form.addEventListener("input", () => { formDirty = true; syncDirty(); });
  form.addEventListener("change", () => { formDirty = true; syncDirty(); });
  document.getElementById("cancel-shot").addEventListener("click", () => {
    if (discardDraft()) resetForm();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (data === null) {
      showErrors(["Load a supported local video before annotating."]);
      return;
    }
    const shot = {
      event_id: editingId ?? crypto.randomUUID(),
      event_type: "shot",
      player_id: player.value.trim() === "" ? null : player.value,
      start_time: times.start.value.trim() === "" ? NaN : Number(times.start.value),
      release_time: times.release.value.trim() === "" ? NaN : Number(times.release.value),
      end_time: times.end.value.trim() === "" ? NaN : Number(times.end.value),
      outcome: outcome.value,
      source: "manual",
      verification_status: "pending"
    };
    const candidate = {
      ...data,
      events: editingId === null ? [...data.events, shot] :
        data.events.map(item => item.event_id === editingId ? shot : item)
    };
    const result = schema.validateDocument(candidate);
    if (!result.valid) { showErrors(result.errors); return; }
    if (editingId !== null && !window.confirm("Replace the saved values for this shot?")) return;
    candidate.events.sort((a, b) => a.release_time - b.release_time ||
      a.start_time - b.start_time || a.event_id.localeCompare(b.event_id));
    data = candidate;
    resetForm();
    render();
    syncDirty();
  });
  document.addEventListener("annotator:time-capture", event => {
    if (data === null || !Object.hasOwn(times, event.detail.key)) return;
    times[event.detail.key].value = String(event.detail.time);
    formDirty = true;
    syncDirty();
  });
  document.addEventListener("annotator:video-change", event => {
    data = event.detail === null ? null :
      schema.createDocument(event.detail.id, event.detail.duration_seconds);
    fields.disabled = data === null;
    resetForm();
    render();
  });
  // Restore is atomic: validate/match/confirm before mutating saved data or the draft.
  globalThis.AnnotatorShots = Object.freeze({
    getDocument: () => data === null ? null : structuredClone(data),
    restoreDocument: candidate => {
      const result = schema.validateDocument(candidate);
      if (!result.valid) return { restored: false, errors: result.errors };
      if (data === null) return { restored: false, errors: ["Load the matching local video first."] };
      if (candidate.video.id !== data.video.id || candidate.video.duration_seconds !== data.video.duration_seconds) {
        return { restored: false, errors: ["Video mismatch: clip ID and duration must both match."] };
      }
      const replacement = structuredClone(candidate);
      if (!window.confirm("Replace all saved annotations and any unsaved form changes with this JSON document?")) {
        return { restored: false, errors: [], cancelled: true };
      }
      replacement.events.sort((a, b) => a.release_time - b.release_time ||
        a.start_time - b.start_time || a.event_id.localeCompare(b.event_id));
      data = replacement;
      resetForm();
      render();
      syncDirty();
      return { restored: true, errors: [] };
    }
  });
  fields.disabled = true;
  render();
})();
