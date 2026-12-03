import type {
    WolfJumpPhase,
    WolfJumpTrajectory,
    WolfResolvedAnchor,
} from './wolfTypes';

export type BezierTuple = readonly [number, number, number, number];

/** Curvas inspiradas no Editor de Curvas (Pico, Pico suave, Arranque tardio, Freio longo, Geo All Day). */
export const CURVES = {
    pico: [0.65, 0, 0.35, 1] as BezierTuple,
    picoSuave: [0.37, 0, 0.23, 1] as BezierTuple,
    arranqueTardio: [0.7, 0, 0.2, 1] as BezierTuple,
    freioLongo: [0.12, 0.88, 0.16, 1] as BezierTuple,
    geoAllDay: [0.22, 1, 0.36, 1] as BezierTuple,
} as const;

const sampleBezier = (a: number, b: number, t: number) => {
    const inv = 1 - t;
    return 3 * inv * inv * t * a + 3 * inv * t * t * b + t * t * t;
};

const sampleSlope = (a: number, b: number, t: number) => {
    const inv = 1 - t;
    return 3 * inv * inv * a + 6 * inv * t * (b - a) + 3 * t * t * (1 - b);
};

export function evalBezier(curve: BezierTuple, t: number): number {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const [x1, y1, x2, y2] = curve;
    let u = t;
    for (let i = 0; i < 6; i += 1) {
        const err = sampleBezier(x1, x2, u) - t;
        if (Math.abs(err) < 1e-4) break;
        const slope = sampleSlope(x1, x2, u);
        if (Math.abs(slope) < 1e-5) break;
        u = Math.min(1, Math.max(0, u - err / slope));
    }
    return sampleBezier(y1, y2, u);
}

/** Arco com hang-time realista no topo do salto. */
export function evalJumpArc(u: number): number {
    return u <= 0 || u >= 1 ? 0 : Math.pow(Math.sin(u * Math.PI), 0.82);
}

/** Amortecimento exponencial independente de FPS (60Hz / 120Hz / 144Hz). */
export function smoothDamp(current: number, target: number, lambda: number, dtSec: number): number {
    return current + (target - current) * (1 - Math.exp(-lambda * dtSec));
}

const CROUCH_END = 0.14;
const LAND_START = 0.86;

export function chooseJumpKind(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number
): 'jump-side' | 'jump-front' {
    const dx = Math.abs(toX - fromX);
    const dy = toY - fromY;
    return dy > 34 && dx <= 240 ? 'jump-front' : 'jump-side';
}

export function computeJumpDurationMs(distPx: number, kind: 'jump-side' | 'jump-front'): number {
    const base = kind === 'jump-front' ? 720 : 680;
    return Math.round(base + Math.min(300, distPx * 0.36));
}

export function computeArcHeight(dx: number, dy: number, kind: 'jump-side' | 'jump-front'): number {
    if (kind === 'jump-front') {
        return Math.min(96, Math.max(46, Math.abs(dy) * 0.24 + 38));
    }
    return Math.min(150, Math.max(58, Math.hypot(dx, dy) * 0.25 + 36));
}

export function buildJumpTrajectory(
    fromViewX: number,
    fromViewY: number,
    target: WolfResolvedAnchor,
    now: number,
    scrollX: number,
    scrollY: number,
    skipCrouch = false
): WolfJumpTrajectory {
    const kind = chooseJumpKind(fromViewX, fromViewY, target.viewX, target.viewY);
    const dx = target.viewX - fromViewX;
    const dy = target.viewY - fromViewY;
    const durationMs = computeJumpDurationMs(Math.hypot(dx, dy), kind);
    const startTime = skipCrouch ? now - durationMs * CROUCH_END : now;
    const baseArc = computeArcHeight(dx, dy, kind);
    return {
        active: true,
        kind,
        startTime,
        durationMs,
        fromDocX: fromViewX + scrollX,
        fromDocY: fromViewY + scrollY,
        toAnchorId: target.id,
        toRatioX: target.ratioX,
        fallbackDocX: target.viewX + scrollX,
        fallbackDocY: target.viewY + scrollY,
        arcHeight: skipCrouch ? Math.max(28, baseArc * 0.55) : baseArc,
        phase: skipCrouch ? 'air-up' : 'crouch',
        pitchDeg: 0,
        depthScale: 1,
    };
}

export interface JumpStepResult {
    done: boolean;
    docX: number;
    docY: number;
    phase: WolfJumpPhase;
    pitchDeg: number;
    depthScale: number;
    scaleX: number;
    scaleY: number;
    shadowScale: number;
}

export function stepJumpTrajectory(
    jump: WolfJumpTrajectory,
    now: number,
    liveTargetDocX: number,
    liveTargetDocY: number
): JumpStepResult {
    const t = Math.min(1, Math.max(0, now - jump.startTime) / jump.durationMs);

    if (t <= CROUCH_END) {
        const c = evalBezier(CURVES.picoSuave, t / CROUCH_END);
        return {
            done: false,
            docX: jump.fromDocX,
            docY: jump.fromDocY,
            phase: 'crouch',
            pitchDeg: 0,
            depthScale: 1,
            scaleX: 1 + 0.06 * c,
            scaleY: 1 - 0.12 * c,
            shadowScale: 1 + 0.08 * c,
        };
    }

    if (t >= LAND_START) {
        const l = (t - LAND_START) / (1 - LAND_START);
        const squash = Math.sin(l * Math.PI) * (1 - l * 0.45);
        return {
            done: t >= 1,
            docX: liveTargetDocX,
            docY: liveTargetDocY,
            phase: 'land',
            pitchDeg: 0,
            depthScale: 1,
            scaleX: 1 + 0.08 * squash,
            scaleY: 1 - 0.1 * squash,
            shadowScale: 1 + 0.14 * squash,
        };
    }

    const u = (t - CROUCH_END) / (LAND_START - CROUCH_END);
    const easeX = evalBezier(CURVES.freioLongo, u);
    const easeY = evalBezier(CURVES.picoSuave, u);
    const arc = evalJumpArc(u);

    const docX = jump.fromDocX + (liveTargetDocX - jump.fromDocX) * easeX;
    const docY = jump.fromDocY + (liveTargetDocY - jump.fromDocY) * easeY - jump.arcHeight * arc;
    const tangentWave = -Math.cos(u * Math.PI);
    const stretch = Math.abs(tangentWave) * 0.05;

    return {
        done: false,
        docX,
        docY,
        phase: u < 0.48 ? 'air-up' : 'air-down',
        pitchDeg: jump.kind === 'jump-side' ? Number((tangentWave * 14).toFixed(2)) : 0,
        depthScale: jump.kind === 'jump-front' ? 1 + 0.13 * arc : 1,
        scaleX: 1 - stretch * 0.6,
        scaleY: 1 + stretch,
        shadowScale: Math.max(0.34, 1 - 0.62 * arc),
    };
}

export function pickCardStrollRatio(anchor: WolfResolvedAnchor, currentRatioX: number): number | null {
    const span = anchor.maxViewX - anchor.minViewX;
    if (anchor.kind === 'word' || span < 92) return null;
    const rect = anchor.el.getBoundingClientRect();
    if (rect.width < 120) return null;
    const minR = (anchor.minViewX - rect.left) / rect.width;
    const maxR = (anchor.maxViewX - rect.left) / rect.width;
    const goRight = currentRatioX <= (minR + maxR) * 0.5;
    const delta = (maxR - minR) * (0.28 + Math.random() * 0.2);
    const target = goRight ? Math.min(maxR, currentRatioX + delta) : Math.max(minR, currentRatioX - delta);
    return Number(target.toFixed(3));
}
