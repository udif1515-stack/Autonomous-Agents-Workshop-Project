"use strict";

(() => {
  const status = document.getElementById("status");
  const picker = document.getElementById("video-file");
  const video = document.getElementById("video");
  const message = document.getElementById("video-message");
  const controls = document.getElementById("capture-controls");
  const clock = document.getElementById("current-time");
  const outputs = Object.fromEntries(["start", "release", "end"].map(
    key => [key, document.getElementById(key + "-time")]));
  const clipId = document.getElementById("video-id");
  const clipIdDisplay = document.getElementById("video-id-display");
  let selectedId = null;
  let objectUrl = null;
  let metadata = null;
  let ready = false;
  let annotationsPresent = false;
  let captured = { start: null, release: null, end: null };

  const hasWork = () => annotationsPresent || Object.values(captured).some(value => value !== null);
  function resetCaptures() {
    captured = { start: null, release: null, end: null };
    for (const output of Object.values(outputs)) output.value = "Not captured";
    clock.value = "0.000";
  }
  function releaseVideo() {
    ready = false;
    metadata = null;
    clipIdDisplay.textContent = "No clip selected";
    controls.disabled = true;
    video.controls = false;
    video.pause();
    video.removeAttribute("src");
    video.load();
    if (objectUrl !== null) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
  function fail(text) {
    releaseVideo();
    resetCaptures();
    annotationsPresent = false;
    message.textContent = text;
    document.dispatchEvent(new CustomEvent("annotator:video-change", { detail: null }));
  }
  picker.addEventListener("change", () => {
    const file = picker.files[0];
    picker.value = ""; // Allow selecting the same file again, including after cancellation.
    if (!file) return;
    const requestedId = clipId.value.trim();
    if (requestedId && !/^[A-Za-z0-9_-]{1,80}$/.test(requestedId)) {
      message.textContent = "Clip ID must use 1–80 letters, digits, underscores or hyphens. Do not use filenames or paths.";
      return;
    }
    if (hasWork() && !window.confirm("Replace this video and discard its captured times and annotations?")) return;
    selectedId = requestedId || crypto.randomUUID();
    releaseVideo();
    resetCaptures();
    annotationsPresent = false;
    document.dispatchEvent(new CustomEvent("annotator:video-change", { detail: null }));
    if (file.size === 0 || (file.type && video.canPlayType(file.type) === "")) {
      message.textContent = "Unsupported or empty video. Choose a video format supported by this browser.";
      return;
    }
    message.textContent = "Loading local video metadata…";
    try {
      objectUrl = URL.createObjectURL(file);
      video.src = objectUrl;
      video.load();
    } catch {
      fail("The local video could not be opened. Choose another file.");
    }
  });
  video.addEventListener("loadedmetadata", () => {
    if (objectUrl === null || video.currentSrc !== objectUrl || video.readyState < 1) return;
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      fail("This video has no readable finite duration. Choose another local video.");
      return;
    }
    metadata = { id: selectedId, duration_seconds: video.duration };
    clipIdDisplay.textContent = metadata.id;
    ready = true;
    video.controls = true;
    controls.disabled = false;
    message.textContent = "Local video ready. Duration: " + video.duration.toFixed(3) + " seconds.";
    document.dispatchEvent(new CustomEvent("annotator:video-change", { detail: { ...metadata } }));
  });
  video.addEventListener("error", () => {
    if (objectUrl !== null && video.error) {
      fail("The video is unreadable or its codec is unsupported. Choose another local video.");
    }
  });
  function updateClock() {
    clock.value = ready && Number.isFinite(video.currentTime) ? video.currentTime.toFixed(3) : "0.000";
  }
  video.addEventListener("timeupdate", updateClock);
  video.addEventListener("seeked", updateClock);
  video.addEventListener("seeking", () => { controls.disabled = true; });
  video.addEventListener("seeked", () => { controls.disabled = !ready; });
  for (const button of document.querySelectorAll("[data-capture]")) {
    button.addEventListener("click", () => {
      const time = video.currentTime;
      if (!ready || video.seeking || !Number.isFinite(time) || time < 0 || time > video.duration) return;
      const key = button.dataset.capture;
      captured[key] = time; // Keep actual seconds; do not round the captured value.
      outputs[key].value = String(time);
      document.dispatchEvent(new CustomEvent("annotator:time-capture", { detail: { key, time } }));
      updateClock();
    });
  }
  window.addEventListener("beforeunload", event => {
    if (hasWork()) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  // Follow-up event editing can report unsaved annotations without persisting private data.
  globalThis.AnnotatorPlayback = Object.freeze({
    getVideoMetadata: () => metadata === null ? null : { ...metadata },
    getCapturedTimes: () => ({ ...captured }),
    setAnnotationsPresent: value => { annotationsPresent = Boolean(value); }
  });
  status.textContent = "Local interface ready";
  status.dataset.ready = "true";
})();
