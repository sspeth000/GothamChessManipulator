(() => {
  "use strict";

  const KEY = "__gothamChessManipulator";
  const MP4_URL = "https://raw.githubusercontent.com/sspeth000/GothamChessManipulator/main/data/source.mp4";

  if (window[KEY]) {
    window[KEY].toggle();
    return;
  }

  const state = {
    active: false,
    video: null,
    panel: null,
    status: null
  };

  function setStatus(message) {
    if (state.status) state.status.textContent = message;
  }

  function buildPanel() {
    const panel = document.createElement("section");
    panel.id = "gcm-panel";
    panel.style.cssText = [
      "position:fixed",
      "z-index:2147483647",
      "right:12px",
      "bottom:12px",
      "width:min(270px,calc(100vw - 24px))",
      "padding:12px",
      "background:#101014",
      "color:#fff",
      "border:1px solid #555",
      "border-radius:13px",
      "font:13px/1.4 system-ui,sans-serif",
      "box-shadow:0 8px 32px #0009"
    ].join(";");

    const heading = document.createElement("div");
    heading.textContent = "GothamChessManipulator";
    heading.style.cssText = "font-weight:700;margin-bottom:6px";

    const status = document.createElement("div");
    status.textContent = "Starting engine…";
    status.style.cssText = "color:#bbb;font-size:11px;margin-bottom:9px";
    state.status = status;

    const video = document.createElement("video");
    video.playsInline = true;
    video.controls = true;
    video.muted = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";
    video.style.cssText = "display:block;width:100%;max-height:180px;background:#000;border-radius:8px;margin-bottom:9px";
    video.addEventListener("loadedmetadata", () => {
      const duration = Number.isFinite(video.duration) ? video.duration.toFixed(2) + "s" : "unknown length";
      setStatus("MP4 loaded · " + video.videoWidth + "×" + video.videoHeight + " · " + duration);
    });
    video.addEventListener("canplay", () => {
      setStatus("MP4 ready · " + video.videoWidth + "×" + video.videoHeight);
    });
    video.addEventListener("error", () => {
      const code = video.error?.code || "unknown";
      setStatus("MP4 failed to load (media error " + code + "). Check that data/source.mp4 exists in the repo.");
    });

    const note = document.createElement("div");
    note.textContent = "Loading the source video only. Page-pixel processing is not active yet.";
    note.style.cssText = "color:#999;font-size:10px;margin-bottom:9px";

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.style.cssText = "padding:7px 11px;border:0;border-radius:7px;background:#eee;color:#111;font-weight:600";
    close.addEventListener("click", stop);

    panel.append(heading, status, video, note, close);
    document.documentElement.appendChild(panel);
    state.panel = panel;
    state.video = video;
  }

  function start() {
    if (state.active) return;
    state.active = true;
    buildPanel();
    state.video.src = MP4_URL;
    state.video.load();
  }

  function stop() {
    state.active = false;
    if (state.video) {
      state.video.pause();
      state.video.removeAttribute("src");
      state.video.load();
    }
    state.panel?.remove();
    state.panel = null;
    state.video = null;
    state.status = null;
  }

  function toggle() {
    if (state.active) stop();
    else start();
  }

  window[KEY] = { start, stop, toggle };
  window.GothamChessManipulator = window[KEY];
  start();
})();
