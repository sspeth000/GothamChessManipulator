# Deformation data

The extractor will generate `motion.json` here after the reference MP4 is analyzed.

Expected JSON shape:

```json
{
  "fps": 30,
  "duration": 19.03,
  "grid": [48, 36],
  "frames": [
    {
      "dx": [],
      "dy": [],
      "sx": [],
      "sy": [],
      "rotation": [],
      "skewX": []
    }
  ]
}
```

Each array contains one value per grid cell, in row-major order. Displacements are normalized to CSS pixels at the reference viewport scale; scale values are multiplicative and default to 1. The browser engine samples the grid at each element's normalized center position.

This is an intermediate format. Once measured data volume is known, it can be packed into a compact binary representation.
