(() => {
  "use strict";

  const KEY = "__gothamChessManipulator";
  if (window[KEY]) {
    window[KEY].toggle();
    return;
  }

  const DATA_URL = "https://raw.githubusercontent.com/sspeth000/GothamChessManipulator/main/data/GothamChessManipulator-motion.json";
  const state = {
    active: false,
    raf: 0,
    start: 0,
    data: null,
    items: [],
    panel: null,
    status: null
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function visible(el) {
    if (!(el instanceof HTMLElement)) return false;
    if (el.closest("#gcm-panel")) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 8 && r.height > 8 &&
      s.display !== "none" && s.visibility !== "hidden" &&
      Number(s.opacity) > 0.02;
  }

  function collect() {
    restoreElements();
    state.items = [...document.body.querySelectorAll("*")]
      .filter(visible)
      .filter(el => ![...el.children].some(visible))
      .map(el => {
        const r = el.getBoundingClientRect();
        return {
          el,
          x: (r.left + r.width / 2) / Math.max(1, innerWidth),
          y: (r.top + r.height / 2) / Math.max(1, innerHeight),
          original: {
            transform: el.style.transform,
            transformOrigin: el.style.transformOrigin,
            willChange: el.style.willChange
          }
        };
      });

    state.items.forEach(item => {
      item.el.style.transformOrigin = "50% 50%";
      item.el.style.willChange = "transform";
    });
  }

  function restoreElements() {
    for (const item of state.items) {
      if (!item.el?.isConnected) continue;
      item.el.style.transform = item.original.transform;
      item.el.style.transformOrigin = item.original.transformOrigin;
      item.el.style.willChange = item.original.willChange;
    }
    state.items = [];
  }

  function frameAt(seconds) {
    const frames = state.data?.frames;
    if (!Array.isArray(frames) || !frames.length) return null;
    const fps = Number(state.data.fps) || 30;
    const index = Math.floor(seconds * fps) % frames.length;
    return frames[index];
  }

  function sampleGrid(frame, x, y) {
    const gw = state.data.grid?.[0] || 1;
    const gh = state.data.grid?.[1] || 1;
    const ix = clamp(Math.round(x * (gw - 1)), 0, gw - 1);
    const iy = clamp(Math.round(y * (gh - 1)), 0, gh - 1);
    const i = iy * gw + ix;
    const get = (key, fallback) => {
      const a = frame[key];
      return Array.isArray(a) && Number.isFinite(Number(a[i])) ? Number(a[i]) : fallback;
    };
    return {
      dx: get("dx", 0),
      dy: get("dy", 0),
      sx: get("sx", 1),
      sy: get("sy", 1),
      rotation: get("rotation", 0),
      skewX: get("skewX", 0)
    };
  }

  function procedural(t, x, y) {
    // Temporary fallback only. Replaced by measured MP4-derived grids.
    const wave = Math.sin(t * 2.4 + x * 5.1 - y * 3.7);
    const pulse = Math.sin(t * 1.35 + y * 7.0 + x * 2.0);
    return {
      dx: wave * 7,
      dy: pulse * 5,
      sx: 1 + wave * 0.10,
      sy: 1 - wave * 0.12 + pulse * 0.035,
      rotation: wave * 1.8,
      skewX: pulse * 2.2
    };
  }

  function animate(now) {
    if (!state.active) return;
    const t = (now - state.start) / 1000;
    const frame = state.data ? frameAt(t) : null;

    for (const item of state.items) {
      if (!item.el.isConnected) continue;
      const d = frame ? sampleGrid(frame, item.x, item.y) : procedural(t, item.x, item.y);
      const sx = clamp(d.sx, 0.35, 2.8);
      const sy = clamp(d.sy, 0.35, 2.8);
      const dx = clamp(d.dx, -180, 180);
      const dy = clamp(d.dy, -180, 180);
      const base = item.original.transform && item.original.transform !== "none"
        ? item.original.transform + " "
        : "";
      item.el.style.transform =
        base +
        "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px,0) " +
        "rotate(" + clamp(d.rotation, -25, 25).toFixed(2) + "deg) " +
        "skewX(" + clamp(d.skewX, -25, 25).toFixed(2) + "deg) " +
        "scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")";
    }

    if (state.status) {
      state.status.textContent = state.data
        ? "MP4-derived motion data loaded"
        : "Procedural preview · waiting for GothamChessManipulator-motion.json";
    }
    state.raf = requestAnimationFrame(animate);
  }

  function buildPanel() {
    if (state.panel?.isConnected) return;
    const panel = document.createElement("div");
    panel.id = "gcm-panel";
    panel.style.cssText = [
      "position:fixed", "z-index:2147483647", "right:12px", "bottom:12px",
      "max-width:calc(100vw - 24px)", "padding:12px 14px",
      "background:#101014", "color:#fff", "border:1px solid #555",
      "border-radius:12px", "font:13px/1.4 system-ui,sans-serif",
      "box-shadow:0 8px 32px #0008"
    ].join(";");

    const label = document.createElement("div");
    label.textContent = "GothamChessManipulator";
    label.style.cssText = "font-weight:700;margin-bottom:5px";

    const status = document.createElement("div");
    status.style.cssText = "color:#bbb;margin-bottom:9px;font-size:11px";
    status.textContent = "Loading deformation data…";
    state.status = status;

    const button = document.createElement("button");
    button.textContent = "Restore page";
    button.style.cssText = "padding:7px 10px;border:0;border-radius:7px;background:#eee;color:#111;font-weight:600";
    button.addEventListener("click", stop);

    const close = document.createElement("button");
    close.textContent = "×";
    close.setAttribute("aria-label", "Close");
    close.style.cssText = "float:right;margin-left:12px;background:transparent;color:#fff;border:0;font-size:19px";
    close.addEventListener("click", stop);

    panel.append(close, label, status, button);
    document.documentElement.appendChild(panel);
    state.panel = panel;
  }

  async function loadData() {
    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const json = await response.json();
      if (!Array.isArray(json.frames) || !Array.isArray(json.grid)) {
        throw new Error("Unexpected motion data format");
      }
      state.data = json;
    } catch (error) {
      state.data = null;
      if (state.status) {
        state.status.textContent = "Preview mode: motion data not published yet";
      }
    }
  }

  function start() {
    if (state.active) {
      stop();
      return;
    }
    state.active = true;
    state.start = performance.now();
    buildPanel();
    collect();
    loadData().then(() => {
      if (!state.active) return;
      cancelAnimationFrame(state.raf);
      state.start = performance.now();
      state.raf = requestAnimationFrame(animate);
    });
    window.addEventListener("resize", collect);
    window.addEventListener("scroll", collect, { passive: true });
  }

  function stop() {
    state.active = false;
    cancelAnimationFrame(state.raf);
    window.removeEventListener("resize", collect);
    window.removeEventListener("scroll", collect);
    restoreElements();
    state.panel?.remove();
    state.panel = null;
    state.status = null;
  }

  function toggle() {
    if (state.active) stop();
    else start();
  }

  window[KEY] = { start, stop, toggle };
  window.GothamChessManipulator = window[KEY];
})();
