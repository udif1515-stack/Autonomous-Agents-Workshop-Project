"use strict";

// Run in a browser on index.html after app.js. All media is synthetic and in memory.
// No real footage, downloads, persistence, dependencies or network requests.
globalThis.runPlaybackTests = async () => {
  const passed = [];
  const check = (name, condition) => {
    if (!condition) throw new Error("FAIL: " + name);
    passed.push(name);
  };
  const waitFor = async (predicate, label) => {
    const start = performance.now();
    while (!predicate()) {
      if (performance.now() - start > 10000) throw new Error("Timeout: " + label);
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  };
  const picker = document.getElementById("video-file");
  const video = document.getElementById("video");
  const controls = document.getElementById("capture-controls");
  const message = document.getElementById("video-message");
  const api = globalThis.AnnotatorPlayback;
  function select(file) {
    const transfer = new DataTransfer();
    if (file) transfer.items.add(file);
    picker.files = transfer.files;
    picker.dispatchEvent(new Event("change"));
  }
  const nativeConfirm = window.confirm;
  const nativeRevoke = URL.revokeObjectURL;
  const revoked = [];
  URL.revokeObjectURL = url => { revoked.push(url); nativeRevoke.call(URL, url); };
  try {
    check("local scripts loaded", document.getElementById("status").textContent === "Local interface ready");
    check("stylesheet loaded", getComputedStyle(video).display === "block");
    check("initial capture disabled", controls.disabled && !video.controls);
    document.querySelector("details").open = true;
    check("privacy rules available", document.querySelectorAll("details li").length === 5);
    check("capture initially empty", Object.values(api.getCapturedTimes()).every(value => value === null));
    check("metadata initially absent", api.getVideoMetadata() === null);
    const mime = ["video/mp4;codecs=avc1.42E01E", "video/mp4"].find(type => MediaRecorder.isTypeSupported(type));
    if (!mime) throw new Error("MP4 recording unavailable in this browser");
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 90;
    const context = canvas.getContext("2d");
    const stream = canvas.captureStream(10);
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const stopped = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = reject;
    });
    let frame = 0;
    const paint = () => {
      context.fillStyle = frame++ % 2 ? "#df7e20" : "#203f5f";
      context.fillRect(0, 0, 160, 90);
    };
    paint();
    recorder.start();
    const interval = setInterval(paint, 100);
    await new Promise(resolve => setTimeout(resolve, 2200));
    recorder.stop();
    await stopped;
    clearInterval(interval);
    stream.getTracks().forEach(track => track.stop());
    const file = new File(chunks, "synthetic-colors.mp4", { type: "video/mp4" });
    const header = new TextDecoder().decode((await file.arrayBuffer()).slice(0, 32));
    check("synthetic fixture is an MP4 container", header.includes("ftyp"));
    select(file);
    check("capture disabled while metadata loads", controls.disabled && api.getVideoMetadata() === null);
    await waitFor(() => api.getVideoMetadata() !== null || /unreadable|finite duration/.test(message.textContent), "MP4 metadata");
    check("local MP4 metadata loaded", api.getVideoMetadata() !== null);
    check("finite positive duration", Number.isFinite(video.duration) && video.duration > 1);
    check("native controls enabled after metadata", video.controls && !controls.disabled);
    const firstId = api.getVideoMetadata().id;
    video.currentTime = 0.75;
    await waitFor(() => !video.seeking && Math.abs(video.currentTime - 0.75) < 0.01, "native seek");
    check("local MP4 can seek", Math.abs(video.currentTime - 0.75) < 0.01);
    for (const key of ["start", "release", "end"]) {
      const actualTime = video.currentTime;
      document.querySelector('[data-capture="' + key + '"]').click();
      check(key + " captures actual currentTime", api.getCapturedTimes()[key] === actualTime);
    }
    check("live clock matches seek", document.getElementById("current-time").value === video.currentTime.toFixed(3));
    video.muted = true;
    await video.play();
    const playingTime = video.currentTime;
    await new Promise(resolve => setTimeout(resolve, 200));
    video.pause();
    check("native MP4 playback advances time", video.currentTime > playingTime);
    const beforeCancel = JSON.stringify(api.getCapturedTimes());
    const oldUrl = video.src;
    let confirmationCalls = 0;
    window.confirm = () => { confirmationCalls += 1; return false; };
    select(file);
    check("replacement requests confirmation", confirmationCalls === 1);
    check("cancel retains video and captures", video.src === oldUrl && JSON.stringify(api.getCapturedTimes()) === beforeCancel);
    check("cancel does not revoke active URL", !revoked.includes(oldUrl));
    const leave = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(leave);
    check("unsaved captures prevent silent navigation", leave.defaultPrevented);
    window.confirm = () => true;
    select(file);
    check("replacement resets timestamps immediately", Object.values(api.getCapturedTimes()).every(value => value === null));
    check("replacement revokes prior URL", revoked.includes(oldUrl));
    await waitFor(() => api.getVideoMetadata() !== null, "replacement metadata");
    check("replacement has a distinct session video ID", api.getVideoMetadata().id !== firstId);
    api.setAnnotationsPresent(true);
    window.confirm = () => { confirmationCalls += 1; return false; };
    const annotationUrl = video.src;
    select(file);
    check("annotation-only work also prompts", confirmationCalls === 2 && video.src === annotationUrl);
    api.setAnnotationsPresent(false);
    window.confirm = () => true;
    select(new File(["not an MP4"], "synthetic-unreadable.mp4", { type: "video/mp4" }));
    await waitFor(() => /unreadable/.test(message.textContent), "native decoder error");
    check("unreadable media reports native error", /unreadable/.test(message.textContent));
    check("error disables controls and clears metadata", controls.disabled && !video.controls && api.getVideoMetadata() === null);
    select(new File([], "synthetic-empty.mp4", { type: "video/mp4" }));
    check("empty media reports error", /Unsupported or empty/.test(message.textContent));
    select(new File(["synthetic"], "synthetic.txt", { type: "text/plain" }));
    check("unsupported type reports error", /Unsupported or empty/.test(message.textContent));
    select(file);
    await waitFor(() => api.getVideoMetadata() !== null, "recovery metadata");
    check("valid file recovers from media errors", !controls.disabled);
    select(null);
    check("picker cancel preserves current video", api.getVideoMetadata() !== null);
    select(new File([], "synthetic-empty.mp4", { type: "video/mp4" }));
    check("all replaced object URLs revoked", revoked.length >= 4);
    return { passed: passed.length, failed: 0, checks: passed, fixture: { bytes: file.size, mime } };
  } finally {
    window.confirm = nativeConfirm;
    URL.revokeObjectURL = nativeRevoke;
  }
};
