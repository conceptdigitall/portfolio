/**
 * Contratos tipados da coreografia viva do Lobo-Guará (WolfRunner v2).
 * Suporta 2 rigs coordenados (perfil lateral + frontal olhando para o usuário),
 * fases de salto com antecipação/voo/pouso e âncoras declarativas no DOM.
 */

export type WolfPose =
    | 'idle'
    | 'walk'
    | 'run'
    | 'sit-side'
    | 'sit-front'
    | 'jump-side'
    | 'jump-front';

export type WolfRestPose = 'sit-front' | 'sit-side' | 'idle';

export type WolfRig = 'profile' | 'front';

export type WolfJumpPhase = 'none' | 'crouch' | 'air-up' | 'air-down' | 'land';

export type WolfAnchorKind = 'word' | 'card' | 'container' | 'step' | 'footer';

export type WolfAnchorAlign = 'left' | 'center' | 'right';

export interface WolfResolvedAnchor {
    id: string;
    el: HTMLElement;
    kind: WolfAnchorKind;
    restPose: WolfRestPose;
    align: WolfAnchorAlign;
    phraseId?: string;
    /** Posição normalizada [0..1] ao longo da largura do elemento */
    ratioX: number;
    /** Limites seguros em coordenadas da viewport para caminhar sobre o elemento */
    minViewX: number;
    maxViewX: number;
    /** Ponto exato de apoio das patas na viewport */
    viewX: number;
    viewY: number;
}

export interface WolfJumpTrajectory {
    active: boolean;
    kind: 'jump-side' | 'jump-front';
    startTime: number;
    durationMs: number;
    fromDocX: number;
    fromDocY: number;
    toAnchorId: string;
    toRatioX: number;
    fallbackDocX: number;
    fallbackDocY: number;
    arcHeight: number;
    phase: WolfJumpPhase;
    pitchDeg: number;
    depthScale: number;
}

export const WOLF_MOTION_PAUSE_EVENT = 'concept:wolf-motion-pause';

export function getRigForPose(pose: WolfPose): WolfRig {
    return pose === 'sit-front' || pose === 'jump-front' ? 'front' : 'profile';
}

export function emitWolfMotionPause(paused: boolean): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent<boolean>(WOLF_MOTION_PAUSE_EVENT, { detail: paused }));
}
