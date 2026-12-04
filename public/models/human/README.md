# Portfolio human — asset provenance and integration

`portfolio-human.glb` is a CC0 derivative of **Quaternius's Ultimate Modular Men Pack**.
The original author publishes the pack at
<https://quaternius.com/packs/ultimatemodularcharacters.html> and under the Quaternius
account at <https://poly.pizza/bundle/Ultimate-Modular-Men-Pack-ZiH8muWqwQ>.
Both pages explicitly identify the pack as CC0; the author-published individual
model pages also identify each model as CC0. Verified 2026-11-04.
The complete CC0 1.0 legal text is included in `LICENSE-CC0.txt`, retrieved from
<https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt>.
CC0 permits commercial use, modification and redistribution without attribution.

## Original downloaded files

| Model | Author's model page | Exact downloaded file |
|---|---|---|
| Hoodie Character | <https://poly.pizza/m/gKLBoRsyKe> | <https://static.poly.pizza/bcd66ec5-5e81-4901-a222-47abc875fe2a.glb> |
| Casual Character, trousers donor | <https://poly.pizza/m/kZ3DmIoGip> | <https://static.poly.pizza/90a9e2d4-053f-42f1-99a2-8f5e1180ea7f.glb> |

Original SHA-256 fingerprints:

```text
Hoodie: 0de1bcd789d409214cf82f66f61daeb53d2f7de6d914b23e7b3660bfb3dee61e
Casual: fea7e71271203e7073f1a073fa1208de7402df276f87f80e149bf7589b5d46b4
```

The official pack's Google Drive directory is
<https://drive.google.com/drive/folders/1USAAquX2JJWuA2m6zol0KUkFe3UkZ8zX>.
Its individual downloads returned Google's quota-exceeded page, so the above
author-published Poly Pizza GLBs were used. No account, purchase or upload was used.
Original downloads are not duplicated in the repository; their exact URLs and hashes
make the derivative reproducible.

## Derivative changes

- Retained the original human face, hair, sweatshirt, hands, trainers and 62-joint skin.
- Replaced shorts/bare calves with `Casual2_Legs` from the matching modular rig.
- Rebound the donor trousers by verified matching bone names and original inverse binds.
- Replaced legacy metallic FBX materials with matte orange fabric, charcoal trousers,
  warm skin, brown hair and white-soled dark trainers. Removed unused UV attributes.
- Normalized reference idle to height **2**, sole minimum **y=0**, forward **+Z**.
- Stored normals, joint indices and joint weights as bytes (half the bytes per vertex).

## Clips

All eight come from the same original file or are built on its skeleton by the script:
no other source, no retargeting. Sampled at 24 per second (the source's rate), the lift at 12.
A track that never leaves the rest pose is not exported: the mixer puts an unanimated
bone back to the rest pose of the file, which is the same neutral pose.

| Clip | Seconds | From |
|---|---|---|
| `idle` | 1.67 | the author's `Idle_Neutral` |
| `walk` | 1.33 | the author's `Walk`, in place |
| `run` | 0.79 | the author's `Run`, in place (new on 3/12/2026) |
| `wave` | 1.67 | the author's `Wave`, legs solved to planted neutral foot anchors |
| `point` | 1.25 | the author's `Interact` (an open hand to his right), legs planted the same way (new) |
| `work` | 3 | built: standing typing pose, analytic arm IK, small finger and wrist movements |
| `kick` | 1.25 | built on the author's `Kick_Right`: a low pass, foot-path keyframes and leg IK, left foot fixed |
| `lift` | 8 | built (new): squat, right hand closes on a dumbbell on the floor, three curls, back down |

Rebuild with the existing `three` dependency:

```sh
node scripts/prepare-human.mjs /path/to/hoodie.glb /path/to/casual.glb
```

The script also checks the exported file (ground contact and planted feet at 301 samples
per clip, poses independent of what played before, a second mixer on the same model) and
prints the numbers below. `HUMAN_OUT=/some/folder` writes elsewhere, to try a change;
`GRIP_PREVIEW=1` adds a bar in the right hand, to look at the grip (never publish that file).

## Numbers the scene uses (`components/flythrough/fly-actor.tsx`)

Model units: he is 2 tall, feet at the origin, facing +Z, his right at -X.

- Walk and run are in place: one cycle covers about **1.76** (walk; the script measures
  1.85) and **2.3** (run) along +Z. The scene moves him and sets the cycle from the ground covered.
- Kick: the foot meets the ball at **0.55** of the clip; right ankle `[-0.129, 0.136, 0.537]`,
  ball of radius 0.16 resting at `[-0.13, 0.16, 0.72]`.
- Work at half the clip: wrists about `[±0.177, 1.22, 0.320]`, fingers forward and slightly down.
- Lift: the bar's centre rests on the floor at `[-0.27, 0.12, 0.44]`. He holds it from
  second **1** to second **7**; the three curls start at 2.3, 3.5 and 4.7. In the hand the bar's
  centre is at `[0, 0.001164, -0.000326]` in the `WristR` bone's own space (its units are a
  hundredth of the model's), the bar along the bone's x axis.

The file is 705,420 bytes (1,278,056 before the 3/12/2026 rebuild, which had five clips):
6,182 triangles, nine material primitives, 62 joints, no textures.
It loads without Draco, KTX2, Meshopt, Drei or any new dependency.
