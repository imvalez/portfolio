# 3D Models (GLB)

Low-poly decorative artifacts downloaded for the project cards. All files are free /
freely-licensed (CC0 or CC-BY with recorded attribution below, which satisfies the
CC-BY notice requirement). Each file is ≤ 2 MB. Tri/vert counts were parsed from the
GLB json chunk and cross-checked against the source page specs.

## Kept

| File | Source URL | Author | License | Size | Tris | Used for |
| --- | --- | --- | --- | --- | --- | --- |
| `laptop.glb` | <https://www.get3dmodels.com/tools-and-gadgets/computer/> (download: `Computer_by_get3dmodels.glb`) | Quaternius | Public domain (CC0) | 36,092 B | 1,005 | "PDM System" (laptop/computer) |
| `soccer-ball.glb` | <https://www.get3dmodels.com/toys-and-games/low-poly-soccerball/> (download: `Soccer-ball_by_get3dmodels.glb`) | Poly by Google | CC Attribution (CC-BY) | 19,824 B | 180 | "MatchPro" (calcetto ball) |
| `dumbbell.glb` | <https://www.get3dmodels.com/tools-and-gadgets/heavy-duty-dumbbell/> (download: `simple_weight_by_get3dmodels.glb`) | Chenchanchong | CC Attribution (CC-BY) | 1,989,748 B | 3,136 | "Fitness Intelligence" (not loaded by the home: the companion lifts a dumbbell made of three cylinders in code) |
| `phone.glb` | <https://www.get3dmodels.com/robot/iphone-17-pro-max-orange-model/> (download: `phone_17_pro_max_by_get3dmodels.glb`) | Ranguel | CC Attribution (CC-BY) | 1,048,536 B | 24,498 | "Sito Vivo" (phone/mobile) |
| `paint-palette.glb` | <https://www.get3dmodels.com/art-and-sculptures/abstract-color-palette/> (download: `Wall-painting_by_get3dmodels.glb`) | Poly by Google | CC Attribution (CC-BY) | 14,744 B | 100 | "Portfolio per Tattoo artist" (art/craft) |

### Attribution (CC-BY requirement)

- **Computer** (Quaternius) — public domain as published by the author via Get3DModels,
  <https://www.get3dmodels.com/tools-and-gadgets/computer/>.
- **Low Poly Soccerball** (Poly by Google) — CC-BY 3.0; "Poly by Google" is the
  recorded author on <https://www.get3dmodels.com/toys-and-games/low-poly-soccerball/>.
- **Heavy-duty dumbbell** (Chenchanchong) — CC-BY; recorded author
  <https://www.get3dmodels.com/tools-and-gadgets/heavy-duty-dumbbell/>.
- **iPhone 17 Pro Max** (Ranguel) — CC-BY; Ranguel is a Google Poly-era creator,
  recorded author on <https://www.get3dmodels.com/robot/iphone-17-pro-max-orange-model/>.
- **Wall painting / abstract palette** (Poly by Google) — CC-BY 3.0; recorded author
  <https://www.get3dmodels.com/art-and-sculptures/abstract-color-palette/>.

## Loaded by the home (3D ride)

`human/portfolio-human.glb` (705,420 B, CC0, see `human/README.md`), `laptop.glb` and
`soccer-ball.glb`: 761,336 B in all (1,333,972 B before the 3/12/2026 rebuild of the character).
The companion's new clips (run, point, lift) come from the same CC0 Quaternius file: no new source.

## Skipped

| Candidate | Source | Reason |
| --- | --- | --- |
| Khronos `MaterialsVariantsShoe` (CC-BY-4.0, Shopify) | KhronosGroup/glTF-Sample-Assets | GLB is 7,833,592 B — above the 2 MB per-file cap; no smaller Draco variant exists |
| Khronos `AntiqueCamera` (CC0, Maximillan Kamps / UX3D) | KhronosGroup/glTF-Sample-Assets | GLB is 17,540,348 B — above the 2 MB cap |
| Khronos `Lantern` (CC0, Microsoft/Galligan) | KhronosGroup/glTF-Sample-Assets | GLB is 9,564,264 B — above the 2 MB cap |
| Khronos `BoomBox` (CC0, Microsoft) | KhronosGroup/glTF-Sample-Assets | GLB is 10,614,184 B — above the 2 MB cap |
| Khronos `ToyCar` (CC0, Odendahl/Chadwick) | KhronosGroup/glTF-Sample-Assets | GLB is 5,422,412 B — above the 2 MB cap |
| Stylized Laptop (Brandon Westlake) | get3dmodels.com/tools-and-gadgets/laptop | License labelled "Free Standard" only — not verifiable as CC0/CC-BY → rejected |
| iPhone 17 Pro (Ibrahim.Bh) | get3dmodels.com/robot/iphone-17-pro | License labelled "Free Standard" only, 90k verts → rejected |
| three.js `tennyson-bust.glb` (462 KB) | mrdoob/three.js@dev examples | No verifiable license/attribution found in repo history or examples → rejected |
| poly.pizza Dumbbell `PW9q10xh5g` | static.poly.pizza | `HEAD /PW9q10xh5g.glb` → 403 (bucket-gated; key-less static endpoint not available) |
