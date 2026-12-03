import type { ViewportMetrics } from './wolfAnchors';
import { getRigForPose, type WolfJumpPhase, type WolfPose } from './wolfTypes';

const POSE_CLASSES: WolfPose[] = [
    'idle',
    'walk',
    'run',
    'sit-side',
    'sit-front',
    'jump-side',
    'jump-front',
];
const PHASE_CLASSES: WolfJumpPhase[] = ['none', 'crouch', 'air-up', 'air-down', 'land'];

export interface WolfActorPresenter {
    getMetrics: () => ViewportMetrics;
    syncPose: (nextPose: WolfPose, nextPhase?: WolfJumpPhase) => void;
    setFacing: (left: boolean) => void;
    render: (viewX: number, viewY: number, scaleX?: number, scaleY?: number, pitchDeg?: number) => void;
    updateGaze: (pointerX: number, pointerY: number, viewX: number, viewY: number) => void;
}

/**
 * Camada de apresentação DOM/GPU do ator Lobo-Guará:
 * concentra escrita direta de classes CSS, flip horizontal, transform 3D e olhar do cursor
 * sem re-renders React por frame.
 */
export function createWolfActorPresenter(
    actor: HTMLDivElement,
    flip: HTMLDivElement,
    onRigPoseChange: (pose: WolfPose) => void
): WolfActorPresenter {
    let pose: WolfPose = 'sit-front';
    let phase: WolfJumpPhase = 'none';
    let facingLeft = false;

    return {
        getMetrics() {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const scrollY = window.scrollY;
            const scrollable = Math.max(1, document.documentElement.scrollHeight - vh);
            const scrollRatio = Math.min(1, Math.max(0, scrollY / scrollable));
            return {
                vw,
                vh,
                scrollY,
                scrollRatio,
                wolfWidth: actor.offsetWidth || (vw < 640 ? 62 : 112),
            };
        },

        syncPose(nextPose: WolfPose, nextPhase: WolfJumpPhase = 'none') {
            if (nextPose !== pose) {
                const prevPose = pose;
                pose = nextPose;
                POSE_CLASSES.forEach((p) => actor.classList.toggle(`wr-${p}`, p === nextPose));
                if (
                    getRigForPose(prevPose) !== getRigForPose(nextPose) ||
                    prevPose === 'sit-side' ||
                    nextPose === 'sit-side' ||
                    prevPose === 'jump-front' ||
                    nextPose === 'jump-front'
                ) {
                    onRigPoseChange(nextPose);
                }
            }
            if (nextPhase !== phase) {
                phase = nextPhase;
                PHASE_CLASSES.forEach((ph) => actor.classList.toggle(`wr-phase-${ph}`, ph === nextPhase));
            }
        },

        setFacing(left: boolean) {
            if (left === facingLeft) return;
            facingLeft = left;
            flip.classList.toggle('wr-left', left);
        },

        render(viewX: number, viewY: number, scaleX = 1, scaleY = 1, pitchDeg = 0) {
            const w = actor.offsetWidth || 112;
            const h = actor.offsetHeight || w * (160 / 220);
            const signedPitch = facingLeft ? -pitchDeg : pitchDeg;
            actor.style.transform = `translate3d(${(viewX - w * 0.5).toFixed(1)}px, ${(viewY - h * 0.875).toFixed(1)}px, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) rotate(${signedPitch.toFixed(1)}deg)`;
        },

        updateGaze(pointerX: number, pointerY: number, viewX: number, viewY: number) {
            const dx = Math.max(-1.5, Math.min(1.5, (pointerX - viewX) / 260));
            const dy = Math.max(-1.1, Math.min(1.1, (pointerY - (viewY - 40)) / 260));
            actor.style.setProperty('--eye-x', `${dx.toFixed(2)}px`);
            actor.style.setProperty('--eye-y', `${dy.toFixed(2)}px`);
        },
    };
}

/**
 * Quando o usuário arremessa o lobo para um container acima ou abaixo da tela visível,
 * acompanha suavemente com o scroll e retorna o novo scrollY de referência.
 */
export function followThrownTargetScroll(targetViewY: number, vh: number, currentScrollY: number): number {
    if (targetViewY > vh - 50) {
        const delta = targetViewY - vh * 0.52;
        window.scrollBy({ top: delta, behavior: 'smooth' });
        return currentScrollY + delta;
    }
    if (targetViewY < 130) {
        const delta = targetViewY - vh * 0.42;
        window.scrollBy({ top: delta, behavior: 'smooth' });
        return Math.max(0, currentScrollY + delta);
    }
    return currentScrollY;
}
