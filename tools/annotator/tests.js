"use strict";

(() => {
  const button = document.getElementById("run-tests");
  const result = document.getElementById("test-results");
  const fixturePreview = document.getElementById("fixture-preview");
  fixturePreview.textContent = JSON.stringify(AnnotationFixtures, null, 2);
  const suites = [
    ["Synthetic fixtures", () => runFixtureTests()],
    ["Schema", () => runShotEventTests()],
    ["Native playback", () => runPlaybackTests()],
    ["Shot annotations / sorting / IDs", () => runAnnotationTests()],
    ["JSON export and restore", () => runAnnotationFileTests()]
  ];
  let started = false;
  button.addEventListener("click", async () => {
    if (started) return;
    started = true;
    button.disabled = true;
    result.textContent = "";
    document.getElementById("test-summary").textContent = "RUNNING — synthetic checks are in progress.";
    const rows = suites.map(([name]) => {
      const row = document.createElement("li");
      row.textContent = name + ": NOT RUN";
      result.append(row);
      return row;
    });
    const reports = [];
    for (let index = 0; index < suites.length; index += 1) {
      const [name, run] = suites[index];
      if (index === 2 && (!globalThis.MediaRecorder ||
        !["video/mp4;codecs=avc1.42E01E", "video/mp4"].some(type => MediaRecorder.isTypeSupported(type)))) {
        for (let next = index; next < suites.length; next += 1) {
          rows[next].textContent = suites[next][0] + ": NOT RUN — this browser cannot generate the synthetic MP4.";
        }
        document.getElementById("test-summary").textContent = "Partial run: media checks NOT RUN. See suite results.";
        return;
      }
      rows[index].textContent = name + ": RUNNING";
      try {
        const report = await run();
        if (report.failed !== 0) throw new Error("Suite reported failures");
        rows[index].textContent = name + ": PASS — " + report.passed + " passed, 0 failed";
        reports.push({ name, ...report });
      } catch (error) {
        rows[index].textContent = name + ": FAIL — " + String(error.message || error);
        for (let next = index + 1; next < suites.length; next += 1) {
          rows[next].textContent = suites[next][0] + ": NOT RUN — stopped after earlier failure.";
        }
        document.getElementById("test-summary").textContent = "Run failed. Reload this test page before retrying.";
        document.getElementById("test-details").textContent = String(error.stack || error);
        return;
      }
    }
    const total = reports.reduce((count, report) => count + report.passed, 0);
    document.getElementById("test-summary").textContent = "PASS — " + total + " checks passed, 0 failed. Manual smoke review is still separate.";
    document.getElementById("test-details").textContent = JSON.stringify(reports, null, 2);
  });
})();
