# clutchPrint · 클러치 분해도가 스스로 그려지는 청사진

- **Kind**: explainer, a drawing that draws itself (사용자 요청: "부품 분해도가 스스로 그려지는 영상 + 청사진")
- **Medium / style**: drawn, cyanotype blueprint (`blueprint`, engine kit `blueprintKit.ts`)
- **Shape**: 16x9, 1920x1080 (the same sheet size as claim-dots, for the page and Threads)
- **Length**: 24 s, 720 frames at 30 fps, cues on a 5-frame grid, the last 45 frames held
- **Sound**: silent
- **Characters**: none. The recurring token is the pen: nothing moves on the sheet but its nib.

## The part

A single-plate dry clutch with a diaphragm spring (240 mm, a 2-litre car). Chosen because every
part is a solid of revolution on one axis, so an exploded *section* reads cleanly: each part is a
half-profile mirrored about the axis. A floating brake caliper was the other candidate; its
C-shaped body straddles the disc and cannot be exploded along one line without offset views.

Parts: crankshaft flange (reference), flywheel with shrunk-on ring gear, clutch disc (hub, damper
springs, plates, cushion, facings), pressure plate, diaphragm spring, cover, release bearing on
its sleeve, gearbox input shaft (reference).

## What is real

- ISO 128 conventions: adjacent parts lined in opposing directions, thin sections solid, friction
  material cross-lined, shafts / balls / rivets not sectioned, reference parts in phantom line.
- Torque capacity 0.27 x 5.2 kN x 101.3 mm x 2 = 284 N m (Rm = 2/3 (R^3 - r^3)/(R^2 - r^2), R120 r80).
- Ring gear 132 T, module 2.25, tip diameter 301.5.
- The assembled view uses the exploded parts slid home: cover flange on the flywheel face, the
  pressure plate face on the disc's outer facing, the bearing on the finger tips, the shaft's nose
  in the pilot bore and its splines in the hub. The offsets are computed, not eyeballed.
- Detail A: the facing wear limit (rivet head 0.3 mm below the face), the number a clutch
  warranty claim turns on.

Materials, service limits and the drawing number are illustrative, not one maker's spec; the page
says so.

## Order of marks (the film)

Border, title-block box, construction (axis, facing band projected across), the parts from the
engine side out, section lining, the assembled view, Detail A, dimensions, balloons and callouts,
the parts list, service limits, notes, the title block, the title the very last stroke. Then hold.
