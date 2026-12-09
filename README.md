# Swim Analysis Tools

**English** · [한국어](README.ko.md)

Free, on-device technique analysis for swimmers and coaches. Two single-file HTML apps that run in any modern browser: no install, no server, no account. Photos and videos are processed entirely on your device and are never uploaded.

**Live demo:** https://swim-analysis-lab.github.io/swim-analysis-tools/

| App | Folder | What it does |
|---|---|---|
| Streamline posture analysis | `streamline/` | Mark 12 points on a side-view photo of a dry-land streamline to measure shoulder-flexion deficit, elbow/wrist/hip/knee angles, head position, lumbar arch and overall alignment deviation. Includes history comparison (trend charts, joint-line overlays) and mobility exercise suggestions based on the measurements and screening self-tests. |
| Motion trajectory & speed analysis | `motion/` | Six movements: **streamline glide / dolphin kick / swim start / weighted pull-up / countermovement jump (CMJ) / other** (see below). |

### Motion analysis by movement
- **Streamline (wall push-off and glide):** tracks the hips through the glide and fits a quadratic drag model to the drop in horizontal speed, giving the deceleration coefficient *k*, half-speed distance, speed loss and depth change. Marking (or auto-detecting) fingertips, head, shoulder, hip, knee and ankle on one frame shows how far each joint deviates from the fingertip–ankle line, plus shoulder, hip and knee angles.
- **Dolphin kick:** tracks ankle and hip to report kick count, tempo, amplitude, down-kick ratio and speed, forward velocity and distance per kick, kick by kick.
- **Swim start:** tracks head (cap), hip, front-leg knee and ankle. With the wall and water line marked, it measures block departure, flight time, entry distance, take-off speed and angle, entry posture, and knee/hip angles (set position, minimum during push, take-off, entry). With the start signal and breakout marked, it adds block time and breakout distance/time.
- **Weighted pull-up:** tracks the chin to give per-rep displacement, mean velocity, velocity loss and power; with the bar height marked, chin-over-bar; elbow angle checks for full extension at the bottom.
- **CMJ:** tracks hip and toe to compute flight-time jump height, countermovement depth, take-off velocity, time to take-off, RSImod and power.
- **Other:** any movement in a plane parallel to the camera, e.g. barbell lifts.

The history view shows best mean velocity per load for pull-ups and the jump-height trend for CMJ.

## Getting started
- Open the [live demo](https://swim-analysis-lab.github.io/swim-analysis-tools/) on a phone or computer, or open `index.html` locally in a browser.
- When opened from GitHub Pages or a local file, records are stored only in that browser (`localStorage`).
- Motion records also save the tracking result (point paths, timestamps to 0.00001 s, positions to 0.01 px). Choosing **re-open video to fix points/timing** with the same video restores the saved result without re-tracking; the video itself is never stored.
- If a point drifts off a joint, turn on **fix positions**, step through frames, drag as many points as needed, then press **apply** once. Only the corrected points are re-tracked around that region (stopping when they rejoin the old path); other points are left untouched.

## How the numbers are computed
- **Streamline:** shoulder-flexion deficit is the forward tilt of the upper arm relative to the trunk line (hip → shoulder). Alignment deviation is the RMS distance of each joint from the fingertip–ankle line. Good/caution thresholds are provisional, not validated norms.
- **Glide:** with quadratic drag (dv/dt = −k·v²), 1/v = 1/v₀ + k·t is linear, so *k* (1/m) is a straight-line fit of 1/v against time from peak speed to just before the first kick. Half-speed distance is ln2/k. *k* and distances scale with the reference length (a 2× error in the reference gives a 2× error in *k*); the percentage speed loss does not.
- **Trajectory and speed:** a patch around each marked point is found in every frame by zero-mean normalized cross-correlation (ZNCC), using the real frame timestamps from `requestVideoFrameCallback`. Positions are smoothed and differentiated with a 2nd-order Savitzky–Golay filter (about ±0.06 s) to get velocity. Power is shown two ways: load × (g + vertical acceleration) × vertical velocity, and a simple load × g × peak velocity.

## Tracking
Two tracking modes are available in motion analysis:
- **Pose (AI) + texture:** MediaPipe Pose (heavy model, video mode) finds the joints in every frame. The offset between each marked point and its joint is kept in the frame of the bone it belongs to (thigh, shank, foot, head), so the offset rotates with the body, and the final position is refined over a few pixels by texture matching. The first frame is detected three times to settle; left/right swaps are resolved by following the continuous side; and when the pose position matches poorly but texture matches very well at the predicted spot (e.g. a joint hidden by a hand), texture wins. On a real CMJ video where texture alone stuck to the background during the countermovement and flight, this mode followed the knee through 64° in the squat, 174–178° in flight and 50° on landing.
- **Texture only:** brightness-normalized correlation with first, updated and stored templates (up to 6), widened re-search after a loss, partial matching at frame edges, and bone-length constraints between linked points (re-search if a length changes by more than 15%). In synthetic tests (`tests/tracker.test.js`) it kept within 5 px a scene where the previous tracker drifted 55–60 px. Colour channels made results 1–4 px worse in tests, so they are off by default.

## Validation and limitations
- Hand-placed points carry about ±2–3° angle error. Comparing your own records taken under the same conditions is the most reliable use.
- Trajectory analysis measures only motion in a plane parallel to the screen. It needs an original video from a fixed, side-on camera; screen recordings and edited clips may be inaccurate.
- Synthetic validation:
  - Known-speed video (peak 2.34 m/s) measured 2.30–2.31 m/s (about −1.5% from smoothing).
  - Pull-up (3 reps, 0.55/0.53/0.50 m): displacement ±1 cm, mean velocity −4 to +2%, chin–bar ±0.3 cm.
  - CMJ (true 34.5 cm): 35.4 cm at 120 fps, 34.3 cm at 60 fps.
  - Swim start (flight 0.390 s, entry 2.65 m) at 30–240 fps: flight ±1 frame, entry distance ±1 cm, take-off speed/angle ±0.1 m/s and ±1° via a parabolic fit of the flight path.
  - Dolphin kick (2.2 Hz, 45 cm amplitude): tempo ±3%, amplitude ±1 cm, forward velocity ±0.01 m/s.
  - Glide (v₀ 2.3 m/s, k 0.24/m) across 30–240 fps, noise and both directions: k ±0.012, final speed ±0.03 m/s.
  - Joint angles on a synthetic squat (hip 54–170°, knee 66–170°): within 1°. Peak speed of very fast movements (over 4 m/s) reads 2–4% low because of smoothing.
- Real video (user-supplied, 240 fps underwater side view): for dolphin kick, pose tracking linked ankle, hip, knee and shoulder with no body flips and found 2 kicks (1 complete); for streamline, the swimsuit texture alone tracked the hips to the end with an R² of 0.99 on the 1/v fit.
- There is **no validation yet against real videos with ground-truth values**, and testing across many phones is still limited.

## Tests
```
node tests/streamline.test.js
node tests/motion.test.js
node tests/sport.test.js
node tests/swim.test.js
node tests/tracker.test.js
node tests/scale.test.js
node tests/breakout.test.js
node tests/seglen.test.js
node tests/mdc.test.js
node tests/fix.test.js
node tests/glide.test.js
```

## References (streamline exercise suggestions)
- Dry-land streamline spinal alignment and passive drag during towing — Japanese Journal of Swimming and Aquatic Science 22(1)
- Chatard et al. (1990), Eur J Appl Physiol 59 — shoulder flexibility and passive drag
- Dawood et al. (2018), S Afr J Physiother 74(1) — latissimus dorsi length testing
- Heneghan et al. (2019), Transl Sports Med 2 — thoracic extension during arm elevation

Exercise suggestions are estimates based on photos and self-tests, not a medical diagnosis.

## Contributing
Issues and pull requests are welcome, especially real-world test videos (with consent), validation data with ground-truth values, and new movements or metrics.

## License
[MIT License](LICENSE)
