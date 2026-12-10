# GothamChessManipulator

A bookmarklet-driven DOM deformation experiment. The target is to deform the proportions and movement of a live webpage using motion data extracted from reference footage, without playing or embedding the original MP4.

## Project layout

- `bookmarklet/`: small Safari-friendly loader.
- `engine/`: browser-side DOM deformation engine.
- `data/`: compact deformation data generated offline from the reference video.
- `extractor/`: offline video-analysis tools.

## Current status

The browser engine scaffold is being established first. The reference MP4 still needs to be supplied to the extractor before we can generate the actual video-derived deformation data. Until then, the engine uses a clearly marked procedural fallback.

## Planned data pipeline

1. Decode the reference MP4 offline.
2. Estimate frame-to-frame optical flow and regional scale changes.
3. Reduce those measurements into a compact, normalized deformation grid.
4. Export the grid as binary or JSON data.
5. Load that data from this repository and apply it to page elements.

## Bookmarklet

After publishing the repository, create a bookmark in Safari with this URL (replace the username/repository only if the repository is renamed):

```javascript
javascript:(()=>{const s=document.createElement('script');s.src='https://raw.githubusercontent.com/sspeth000/GothamChessManipulator/main/engine/engine.js';s.onload=()=>window.GothamChessManipulator?.start();document.head.appendChild(s)})()
```

The engine has a toggle/restore control so the original page can be recovered.
