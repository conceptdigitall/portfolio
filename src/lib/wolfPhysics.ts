import type {
    WolfJumpPhase,
    WolfJumpTrajectory,
    WolfResolvedAnchor,
} from './wolfTypes';

const CROUCH_END = 0.15;
const LAND_START = 0.87;

export function chooseJumpKind(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number
): 'jump-side' | 'jump-front' {
    const dx = Math.abs(toX - fromX);
    const dy = toY - fromY;
    // Quando desce para um card abaixo sem cruzar grande distância lateral, salta de frente!
    if (dy > 34 && dx <= 240) {
        return 'jump-front';
    }
    return 'jump-side';
}

export function computeJumpDurationMs(distPx: number, kind: 'jump-side' | 'jump-front'): number {
    const base = kind === 'jump-front' ? 620 : 580;
    const scaled = base + Math.min(260, distPx * 0.32);
    return Math.round(scaled);
}

export function computeArcHeight(dx: number, dy: number, kind: 'jump-side' | 'jump-front'): number {
    if (kind === 'jump-front') {
        return Math.min(92, Math.max(42, Math.abs(dy) * 0.22 + 36));
    }
    const dist = Math.hypot(dx, dy);
    return Math.min(145, Math.max(54, dist * 0.24 + 34));
}

export function buildJumpTrajectory(
    fromViewX: number,
    fromViewY: number,
    target: WolfResolvedAnchor,
    now: number,
    scrollX: number,
    scrollY: number
): WolfJumpTrajectory {
    const kind = chooseJumpKind(fromViewX, fromViewY, target.viewX, target.viewY);
    const dx = target.viewX - fromViewX;
    const dy = target.viewY - fromViewY;
    return {
        active: true,
        kind,
        startTime: now,
        durationMs: computeJumpDurationMs(Math.hypot(dx, dy), kind),
        fromDocX: fromViewX + scrollX,
        fromDocY: fromViewY + scrollY,
        toAnchorId: target.id,
        toRatioX: target.ratioX,
        fallbackDocX: target.viewX + scrollX,
        fallbackDocY: target.viewY + scrollY,
        arcHeight: computeArcHeight(dx, dy, kind),
        phase: 'crouch',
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
    shadowScale: number;
}

/**
 * Avalia um quadro (frame) do salto em espaço de documento, garantindo:
 * 1) Antecipação (crouch) fixa na origem
 * 2) Voo parabólico suave (air-up -> air-down) com inclinação tangencial ou escala 2.5D frontal
 * 3) Pouso elástico cravado no destino vivo (mesmo durante scroll ativo)
 */
export function stepJumpTrajectory(
    jump: WolfJumpTrajectory,
    now: number,
    liveTargetDocX: number,
    liveTargetDocY: number
): JumpStepResult {
    const elapsed = Math.max(0, now - jump.startTime);
    const t = Math.min(1, elapsed / jump.durationMs);

    if (t <= CROUCH_END) {
        return {
            done: false,
            docX: jump.fromDocX,
            docY: jump.fromDocY,
            phase: 'crouch',
            pitchDeg: 0,
            depthScale: 1,
            shadowScale: 1.08,
        };
    }

    if (t >= LAND_START) {
        return {
            done: t >= 1,
            docX: liveTargetDocX,
            docY: liveTargetDocY,
            phase: 'land',
            pitchDeg: 0,
            depthScale: 1,
            shadowScale: 1.14,
        };
    }

    const u = (t - CROUCH_END) / (LAND_START - CROUCH_END);
    // Ease-in-out suave em X e parábola física limpa em Y
    const easeX = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const docX = jump.fromDocX + (liveTargetDocX - jump.fromDocX) * easeX;
    const linearY = jump.fromDocY + (liveTargetDocY - jump.fromDocY) * u;
    const lift = 4 * jump.arcHeight * u * (1 - u);
    const docY = linearY - lift;

    const phase: WolfJumpPhase = u < 0.48 ? 'air-up' : 'air-down';

    // Inclinação sutil acompanhando subida e descida no salto lateral
    const rawSlope = (u - 0.48) * 32;
    const pitchDeg = jump.kind === 'jump-side' ? Math.max(-16, Math.min(16, rawSlope)) : 0;

    // Profundidade 2.5D quando salta de frente em direção ao usuário / card inferior
    const depthScale = jump.kind === 'jump-front' ? 1 + 0.14 * Math.sin(u * Math.PI) : 1;

    // Sombra diminui no topo do arco
    const shadowScale = Math.max(0.38, 1 - 0.58 * Math.sin(u * Math.PI));

    return {
        done: false,
        docX,
        docY,
        phase,
        pitchDeg,
        depthScale,
        shadowScale,
    };
}

/**
 * Escolhe um novo ponto de passeio sobre a mesma borda de card/container,
 * quando o elemento é largo o suficiente para o lobo dar alguns passos.
 */
export function pickCardStrollRatio(
    anchor: WolfResolvedAnchor,
    currentRatioX: number
): number | null {
    const span = anchor.maxViewX - anchor.minViewX;
    if (anchor.kind === 'word' || span < 92) return null;

    const rect = anchor.el.getBoundingClientRect();
    if (rect.width < 120) return null;

    const minR = (anchor.minViewX - rect.left) / rect.width;
    const maxR = (anchor.maxViewX - rect.left) / rect.width;
    const midR = (minR + maxR) * 0.5;
    const goRight = currentRatioX <= midR;
    const delta = (maxR - minR) * (0.28 + Math.random() * 0.2);
    const target = goRight ? Math.min(maxR, currentRatioX + delta) : Math.max(minR, currentRatioX - delta);
    return Number(target.toFixed(3));
}
