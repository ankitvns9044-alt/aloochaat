import { GESTURE_TYPES } from '../game/gameplay/GameConstants';
import { clamp, distance2D } from '../utils/helpers';
import { CoordinateMapper } from './CoordinateMapper';
import { GestureDetector, LANDMARK } from './GestureDetector';
import { MovementSmoother } from './MovementSmoother';

const PALM_CONNECTIONS = [
  [0, 1], [0, 5], [0, 17],
  [5, 9], [9, 13], [13, 17],
  [1, 2], [2, 5],
];

const PALM_POLYGON_INDICES = [0, 1, 2, 5, 9, 13, 17];

const FINGER_CHAINS = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [17, 18, 19, 20],
];

const FINGERTIP_INDICES = new Set([4, 8, 12, 16, 20]);

function computeConvexHull(points) {
  if (points.length < 3) return points;
  const sorted = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

export class LandmarkProcessor {
  constructor() {
    this.mapper = new CoordinateMapper();
    this.smoother = new MovementSmoother(0.22, 0.58);
    this.gestureDetector = new GestureDetector();
    this.neutralPalmScale = 0.22;
    this.smoothedDepth = 0;
  }

  setConfig({ deadZone, sensitivity, neutralPalmScale }) {
    this.mapper.setConfig({ deadZone, sensitivity });
    if (typeof neutralPalmScale === 'number' && neutralPalmScale > 0.08) {
      this.neutralPalmScale = neutralPalmScale;
    }
  }

  reset() {
    this.smoother.reset();
    this.gestureDetector.reset();
    this.smoothedDepth = 0;
  }

  /**
   * Processes MediaPipe HandLandmarkerResult into clean excavator control axes.
   */
  process(result) {
    if (!result || !result.landmarks || result.landmarks.length === 0) {
      this.reset();
      return {
        isTracking: false,
        x: 0,
        y: 0,
        turretInput: 0,
        boomInput: 0,
        dipperInput: 0,
        bucketClosed: false,
        isOpenPalm: false,
        confidence: 0,
        gesture: GESTURE_TYPES.NONE,
        pinchDistance: 1,
        palmScale: 0,
        landmarks: null,
        detectedHands: 0,
        landmarkCount: 0,
      };
    }

    const landmarks = result.landmarks[0];
    const handednessScore = result.handednesses?.[0]?.[0]?.score ?? 0.9;

    const wrist = landmarks[LANDMARK.WRIST];
    const middleMcp = landmarks[LANDMARK.MIDDLE_MCP];
    const indexMcp = landmarks[LANDMARK.INDEX_MCP];
    const pinkyMcp = landmarks[LANDMARK.PINKY_MCP];

    const anchorX = (wrist.x + middleMcp.x) * 0.5;
    const anchorY = (wrist.y + middleMcp.y) * 0.5;
    const palmScale = Math.max(
      distance2D(wrist, middleMcp),
      distance2D(indexMcp, pinkyMcp)
    );

    const rawPinchRatio = this.gestureDetector.computePinchRatio(landmarks);
    const mapped = this.mapper.map(anchorX, anchorY);
    const smoothed = this.smoother.update(mapped.x, mapped.y, rawPinchRatio);
    const gestureState = this.gestureDetector.detect(landmarks, smoothed.pinchRatio, palmScale);

    // Depth push/pull controls dipper reach (with generous dead zone to prevent unintentional drift)
    const relDepth = (palmScale - this.neutralPalmScale) / Math.max(this.neutralPalmScale, 0.1);
    const rawDipper =
      Math.abs(relDepth) > 0.22
        ? clamp(Math.sign(relDepth) * ((Math.abs(relDepth) - 0.22) / 0.45), -1, 1)
        : 0;
    this.smoothedDepth = this.smoothedDepth * 0.8 + rawDipper * 0.2;

    const turretInput = gestureState.isOpenPalm ? 0 : smoothed.x;
    const boomInput = gestureState.isOpenPalm ? 0 : smoothed.y;
    const dipperInput = gestureState.isOpenPalm ? 0 : this.smoothedDepth;

    return {
      isTracking: true,
      x: smoothed.x,
      y: smoothed.y,
      turretInput,
      boomInput,
      dipperInput,
      bucketClosed: gestureState.isPinching,
      isOpenPalm: gestureState.isOpenPalm,
      confidence: Number(handednessScore.toFixed(2)),
      gesture: gestureState.gesture,
      pinchDistance: smoothed.pinchRatio,
      palmScale,
      landmarks,
      detectedHands: result.landmarks.length,
      landmarkCount: landmarks.length,
    };
  }
}

/**
 * Draws the 4-layer MediaPipe hand skeleton & pinch overlay over the webcam preview.
 */
export function drawHandLandmarks(ctx, landmarks, width, height, { isPinching, isOpenPalm }) {
  ctx.clearRect(0, 0, width, height);
  if (!landmarks || landmarks.length < 21) return;

  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);

  const pts = landmarks.map((lm) => ({
    x: lm.x * width,
    y: lm.y * height,
  }));

  const primaryColor = isPinching ? '#22c55e' : isOpenPalm ? '#38bdf8' : '#FACC15';
  const palmColor = isPinching ? '#4ade80' : '#38bdf8';

  const hull = computeConvexHull(pts);
  if (hull.length >= 3) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(hull[0].x, hull[0].y);
    for (let i = 1; i < hull.length; i++) {
      ctx.lineTo(hull[i].x, hull[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = isPinching ? 'rgba(34, 197, 94, 0.09)' : 'rgba(250, 204, 21, 0.07)';
    ctx.fill();
    ctx.strokeStyle = isPinching ? 'rgba(34, 197, 94, 0.6)' : 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  const firstPalm = pts[PALM_POLYGON_INDICES[0]];
  ctx.moveTo(firstPalm.x, firstPalm.y);
  for (let i = 1; i < PALM_POLYGON_INDICES.length; i++) {
    const p = pts[PALM_POLYGON_INDICES[i]];
    ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fillStyle = isPinching ? 'rgba(34, 197, 94, 0.16)' : 'rgba(56, 189, 248, 0.14)';
  ctx.fill();

  ctx.strokeStyle = palmColor;
  ctx.lineWidth = 3;
  ctx.shadowColor = palmColor;
  ctx.shadowBlur = 8;
  for (const [a, b] of PALM_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(pts[a].x, pts[a].y);
    ctx.lineTo(pts[b].x, pts[b].y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = primaryColor;
  ctx.shadowBlur = 10;

  for (const chain of FINGER_CHAINS) {
    ctx.beginPath();
    ctx.moveTo(pts[chain[0]].x, pts[chain[0]].y);
    for (let i = 1; i < chain.length; i++) {
      ctx.lineTo(pts[chain[i]].x, pts[chain[i]].y);
    }
    ctx.stroke();
  }
  ctx.restore();

  const thumbTip = pts[LANDMARK.THUMB_TIP];
  const indexTip = pts[LANDMARK.INDEX_TIP];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(thumbTip.x, thumbTip.y);
  ctx.lineTo(indexTip.x, indexTip.y);
  ctx.strokeStyle = isPinching ? '#22c55e' : 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = isPinching ? 3.5 : 1.5;
  if (!isPinching) ctx.setLineDash([4, 4]);
  ctx.shadowColor = isPinching ? '#22c55e' : '#ffffff';
  ctx.shadowBlur = isPinching ? 14 : 0;
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const isWrist = i === LANDMARK.WRIST;
    const isPinchTip = i === LANDMARK.THUMB_TIP || i === LANDMARK.INDEX_TIP;
    const isTip = FINGERTIP_INDICES.has(i);

    const radius = isPinchTip ? (isPinching ? 8 : 6.5) : isWrist ? 6.5 : isTip ? 5 : 3.5;

    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = isPinchTip
      ? isPinching
        ? '#22c55e'
        : '#ffffff'
      : isWrist
      ? '#38bdf8'
      : primaryColor;
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#12161f';
    ctx.stroke();

    if (isPinchTip || isWrist) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 3.5, 0, Math.PI * 2);
      ctx.strokeStyle = isPinchTip
        ? isPinching
          ? '#22c55e'
          : 'rgba(255,255,255,0.65)'
        : 'rgba(56,189,248,0.7)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  ctx.restore();
}
