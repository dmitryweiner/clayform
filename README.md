# [ClayForm](https://dmitryweiner.github.io/clayform/)

**English** · [Русский](README.ru.md)

<img width="764" height="806" alt="image" src="https://github.com/user-attachments/assets/7cbe3f8b-d9f2-4173-808c-dbaf40e35ade" />

**Clay pottery — from parameters to STL.**
A web app: pick a typical shape, turn its dimensions in millimetres, add
relief and roulette patterns — and get a file to print in clay — the same file
[Cast Builder](https://dmitryweiner.github.io/cast-builder/) builds
slip-casting molds from.

A geometric relative of [MathSculpt](https://github.com/dmitryweiner/mathsculpt), but about pottery
rather than mathematical surfaces: the parameters are called “neck”, “belly”
and “base”, the sizes are real, and what comes out can be cast.

## What it does

**Four shape families** after historical references — pot (krynka,
korchaga, teapot), bowl (plate, piala, kylix), cup (mug, skyphos) and vase
(amphora, jug, krater, lekythos). Each has its own parameters: neck, mouth
and base diameters, shoulder sharpness, rim flare, foot height.

The **bulge** of a pot, vase and cup is set by the same three sliders: how
wide (“Width” — the diameter at the widest point; for the cup, “Bulge” — mm
beyond a straight wall, negative for a waist), at what height, and its
**sharpness** — from a full, almost flat-topped bulge (−1) through a smooth
one (0) to a sharp ridge (+1). A bowl is widest at the rim, so it has wall
“Roundness” and a **roundness height** — where the wall turns from shallow
to steep.

Every shape has a **base fillet** — the radius of the edge where the wall or
foot meets the base — and the bowl and vase also have a **foot fillet**, the
radius of the transition from foot to body. A sharp edge chips, ceramics
crack in a sharp inner corner, and clay will not release from a sharp corner
of the mold.

**A concave base**, for every shape: the base goes up into the piece and the
piece stands on its edge, so it does not rock if the base sags a little in
drying. Spherical — the sphere takes the whole base, its radius sets the
depth — or recessed flat: the depth, the width of the foot ring the piece
stands on, and one radius for both corners of the step. The floor inside
follows it: the base stays a plate of one thickness.

The bowl also sets the angle at which the wall leaves the base: 0 is auto (as
the roundness dictates, a shelf from the foot), more makes the wall a Bézier
curve leaving the foot edge at that angle and reaching the rim by the
roundness.

The stated diameter is the diameter of the finished piece. The silhouette is
interpolated with cubic Hermite splines and the Fritsch–Carlson limiter: a
plain spline overshoots the control points by 5–10 %, and a “180 mm belly”
turns into 190.

**Relief** — a wave along the height, around the axis or in a spiral, in five
shapes (sine, triangle, square, half-round ridges, a thin thread). Depth in millimetres, a
zone of effect along the height. The spiral pitch is fractional: per turn the
wave argument grows by freq × pitch, and the seam closes when the product is
whole — with 16 crests, pitches in multiples of ¹⁄₁₆ work.

**A second wave** combines with the first in two ways. *Weave* is the
product of the waves: one runs around, the other along the height, giving
basketry or a waffle. *Modulation* lets the second wave bend the first,
shifting its crests and changing their depth; stranger and richer. Ten
ready **patterns** (ripple, flow, basket, flame, swirl, melon, bands, pine
cone, rings, herringbone) set both waves at once: a good combination is hard
to find by hand.

**Roulette** — a stamping wheel rolled along a band: plain band, rope, Greek
key, zigzag, dots, diamonds, notches, lattice — or **your own image**. Up to
four bands, each with its own pattern, height and depth, as on real pottery.
A whole number of impressions always fits in one turn, so there is no
half-impression at the join.

Continuous patterns (band, rope, zigzag, lattice, Greek key) run as an
unbroken ribbon. For discrete ones (dots, diamonds, notches, image) an
element is a square as wide as the band, and the gap between impressions is
set in millimetres: the number of impressions is chosen automatically, and
the rounding goes to the gap, not to the element.

The Greek key comes in six kinds: classic key, framed key, two-and-a-half
turn spiral, hooks, T-teeth and square wave. Line and gap always follow the
grid exactly, and the band width sets the pattern height. Each kind is
described by an ASCII grid, so new variants are added as lines of text.

An image ornament is any file, scaled down to 64 pixels on its long side in
greyscale: white is full depth, black is the plain wall, and the invert
switch swaps them. Proportions are kept, and the band width sets the image
height. The image lives right in the state and travels with the preset file.
Detail finer than the mesh step is invisible in the preview — raise the
resolution for export.

Element shapes are computed in millimetres, not in tile fractions. A dot is
the print of a ball: the ball radius follows from the footprint and the
depth, so a shallow dimple comes out gentle rather than a squashed hemisphere
with a crater rim. A Greek key line is equally thick along and across even on
a stretched band.

**Handle and spout.** The handle is an arc in the parting plane of the mold,
one or two (amphora); the attachment angles at the top and bottom set how it
leaves the wall.

There are two kinds of spout. A *pulled lip*, as on a krynka: the cavity
follows it, so the pour is a channel rather than a solid lump of clay. A
*tubular* one, as on a teapot: an applied tube arcing from the wall to the
tip, with attachment height, length, diameters at the base and the tip, and
the cut angle. In the STL a real channel is cut through the wall, with walls
as thick as the body, and the tip is opened; for a casting master Cast
Builder fills the channel along with the cavity — slip casting makes the
spout hollow anyway.

Relief and roulette go onto the body of revolution **before** it is united
with the handle and spout, so the applied parts stay smooth. That is on
purpose: a pattern running onto the handle would not release from a split
mold — it would cross the parting plane at an angle.

**The lid** is a body of revolution with a dome, a skirt and a knob (a ball
on a stem, which can be flattened into an ellipse, or a T). The dome gets its
own roulette, and the body's waves follow with the “On the lid too” switch.
All seat diameters are derived from the mouth of the piece, so the lid always
fits; it can rest on the rim or sink onto a gallery inside the mouth. It is
exported as a separate file — or, with “Lid alongside”, in one file with the
piece, skirt down, to print in one go.

**Text and a picture on the side** — up to three lines in the mark's fonts
and a picture from a file, raised or engraved, follow the wall: around along
the arc, up along the silhouette. Waves and roulette fade out under them.
The worker adds and subtracts their solids with booleans, so the letters
have sheer edges — or, with “Letter edges”, rounded or chamfered ones, as
in Plate Builder (an engraved letter's groove gets a rounded floor, the
mark a soft relief); until that build arrives, the preview shows a coarse
imprint.

**A maker's mark** is impressed into the base: a line of text around the
edge (thirteen free fonts, Plate Builder's set — Rubik, Oswald, PT Serif,
Comfortaa, Lobster, Playfair Display, Press Start 2P and others),
optionally followed by the date, and an uploaded logo in the middle
(brightness is depth, with rotation and size). It reads on the upturned
piece; “Show base” turns the camera there. The mark travels everywhere the
piece does: into the printed piece — and from there into the molds Cast
Builder makes.

**The rim edge** is smoothed with a radius, as a potter does with a finger:
the wall is cut lower under the edge and an arc makes up the top, so the
height stays exactly as set. Zero gives the flat cut of a raw edge.

**Export** gives the piece as it is printed in clay: hollow, with the set
wall, base and rim — and the lid as a separate file or, with “Lid
alongside”, in the same one. The same STL is the input for the tooling: the
master positive (filled solid from the hollow piece), the pour boxes for
silicone (the parting scheme is chosen from the shape) and the slump mold
with its punch are built by a separate app, [Cast Builder](https://dmitryweiner.github.io/cast-builder/)
([source](https://github.com/dmitryweiner/cast-builder)).

**The heavy lifting is done by a worker.** Boolean operations (the manifold
WASM module) live in a separate thread: the main one never loads it.
Exporting a piece with a handle at the highest resolution takes seconds —
the tab does not freeze, and a bar at the bottom shows which stage is running.

It also keeps the preview honest. While you drag a slider, the handle and
spout are drawn as separate bodies — fast and, from outside, identical to the
union. Once you stop, the picture is replaced by the real assembly: with the
handle ends trimmed on the inside and a through spout. What is on screen is
what goes into the STL.

**Presets** — the project's name in the top bar opens them: built-in, your own
(in the browser, “Piece N” by default; renamed in place, ↗ to open, 🗑 twice
to delete; a ● before the name when the piece has left its preset) and as
files: 📂 opens a JSON (you can also drop it onto the window), ⬇️ saves the
current state to `clayform-<name>.json` — that is how a piece is moved or
given away. The piece is kept in the browser and is there after a reload; 📄
starts a new one. Undo and redo — ↩ ↪, Ctrl/Cmd+Z on any keyboard layout: a dragged
slider is one step.

**The interface is in English and Russian.** The language comes from the
browser settings (Russian if it is listed before English, English for
everyone else), and 🌐 in the top bar switches it in place, keeping the
piece and the undo history. The choice is remembered.

**On a phone** the panel is a bottom sheet over the model (from 1024 px it
sits beside it): tapping the model hides it, the “⚙ Settings” button at the
bottom brings it back. Long builds show a progress bar right on the model.

**It works offline** after the first visit and installs as an app (a PWA);
new versions arrive by themselves ([docs/offline.md](docs/offline.md), in
Russian).

The panel, presets, undo, the sheet, the 3D view, the worker queue, STL and
the export checks are the shared pieces of the 3D-printing tools,
[maker-kit](https://github.com/dmitryweiner/maker-kit).

The full casting workflow is described (in Russian) in Cast Builder's
[docs](https://github.com/dmitryweiner/cast-builder/blob/main/docs/slip-casting-workflow.ru.md).

A detailed user guide — every shape, attachment and export mode with its
parameters — is in [docs/](docs/README.md) (in Russian).

## Development

```bash
npm install
npm run dev       # vite
npm run check     # tsc (TypeScript 7) + oxlint + prettier + vitest
npm run format    # prettier
npm run smoke     # browser smoke; --preview for the production build, --res 384 for export, --slow for the progress bar
npm run build     # production build → ./dist; GH Actions publishes it to Pages
```

A screenshot in a given state:

```bash
node scripts/snap.mjs --out shots/x.png --view --family vase --lang en \
     --check roulette_on --set roul0_pattern=lattice --set roul0_depth=1.5
```

Golden tests pin the geometry of the families; regenerate them deliberately:
`UPDATE_GOLDEN=1 npx vitest run tests/golden.test.ts`.

## Layout

```
src/geo/       pure geometry core, no Three.js, in millimetres
  profiles     family silhouettes: parameters → r(t)
  relief       the wave and the wave of a wave
  roulette     roulette patterns on a tile
  build        silhouette → lathe mesh → relief → mesh
  hollow       the cavity for direct printing
  concave      concave base: its section and the floor of even thickness over it
  bottom       the outer base on its own grid, for the mark or a concave base
  mark         maker's mark on the base: a line of text and a logo
  decal        side text and picture: the layout on the wall, the calm field, the imprint
  decalSolid   their solids for the worker: letter outlines, a heightfield, bent onto the wall
  handle       handle: a section swept along a Bézier arc (sweep)
  spout        spout: pulled lip and applied tube with a channel
  attach       shared by applied parts: sinking an end into the wall
  lid          lid and its seat: a closed contour revolved (lathe), no CSG
  layout       the lid beside the piece in one file
  overhang     the share of overhangs, a warning for clay printing
  assemble     body ∪ handles ∪ spout, and the same minus cavity and channel,
               on maker-kit's bridge to manifold-3d (WASM)
  message      messages to the user as codes — the core knows no language
src/state/     state, sanitising, presets, the preset file, the piece kept in the browser
src/worker/    protocol, the CSG worker and its client
src/i18n/      ru (reference) and en dictionaries, language, templates
src/ui/        cards, controls, silhouette graph
src/render/    the view: maker-kit's viewer, terracotta and camera looks
```

The invariants everything rests on:

- **`src/geo/` knows nothing of Three.js** — the same separation as in mathsculpt.
- **Everything coming from outside goes through `sanitizeState`.** The core
  may assume valid parameters; a person may have edited a preset file. The worker
  boundary is “outside” too: it sanitises the incoming state again.
- **`src/main.ts` knows nothing of WASM.** Not a single import path from the
  main thread leads to `maker-kit/csg/*` or `manifold-3d`; CI checks that
  the main chunk has no `manifold` in it.
- **Visible text goes only through the dictionaries.** The core and the worker
  speak in message codes; a test fails on any Cyrillic string literal outside
  `src/i18n/ru.ts`.

The model axis is z, the base of the piece at z = 0. The handle (x < 0) and
the spout (x > 0) lie in the XZ plane (y = 0): that is the parting plane of
the mold Cast Builder makes, and a two-part mold would not come off otherwise.

## License

GPL-3.0, see [LICENSE](LICENSE).
