import { useEffect, type RefObject } from 'react';

export interface WolfDragState {
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    pointerY: number;
    vx: number;
    vy: number;
}

export const createInitialDragState = (): WolfDragState => ({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    targetX: 0,
    targetY: 0,
    pointerY: 0,
    vx: 0,
    vy: 0,
});

interface VelocitySample {
    x: number;
    y: number;
    t: number;
}

interface UseWolfDragParams {
    actorRef: RefObject<HTMLDivElement | null>;
    disabled: boolean;
    dragRef: RefObject<WolfDragState>;
    onGrabStart: () => void;
    onDrop: (vx: number, vy: number) => void;
    onClickTap: () => void;
}

const DRAG_THRESHOLD_PX = 8;

/**
 * Controlador de arrastar e arremessar (mouse + touch via Pointer Events):
 * - Movimento < 8px dispara clique/toque (pulinho)
 * - Movimento >= 8px suspende o lobo com leitura contínua de velocidade (px/s)
 *   para soltar ou jogar em direção ao próximo container (esquerda/direita/cima/baixo)
 */
export function useWolfDrag({
    actorRef,
    disabled,
    dragRef,
    onGrabStart,
    onDrop,
    onClickTap,
}: UseWolfDragParams): void {
    useEffect(() => {
        const actor = actorRef.current;
        if (!actor || disabled) return;

        let tracking = false;
        let movedEnough = false;
        let offsetX = 0;
        let offsetY = 0;
        const samples: VelocitySample[] = [];

        const pushSample = (x: number, y: number, t: number) => {
            samples.push({ x, y, t });
            while (samples.length > 1 && t - samples[0].t > 90) {
                samples.shift();
            }
        };

        const computeVelocity = (): { vx: number; vy: number } => {
            if (samples.length < 2) return { vx: 0, vy: 0 };
            const first = samples[0];
            const last = samples[samples.length - 1];
            const dt = (last.t - first.t) / 1000;
            if (dt < 0.008) return { vx: 0, vy: 0 };
            return {
                vx: Math.max(-1800, Math.min(1800, (last.x - first.x) / dt)),
                vy: Math.max(-1800, Math.min(1800, (last.y - first.y) / dt)),
            };
        };

        const onPointerDown = (e: PointerEvent) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            const rect = actor.getBoundingClientRect();
            const currentFootX = rect.left + rect.width * 0.5;
            const currentFootY = rect.top + rect.height * 0.875;

            tracking = true;
            movedEnough = false;
            offsetX = currentFootX - e.clientX;
            offsetY = currentFootY - e.clientY;
            samples.length = 0;
            pushSample(e.clientX, e.clientY, performance.now());

            dragRef.current.pointerId = e.pointerId;
            dragRef.current.startX = e.clientX;
            dragRef.current.startY = e.clientY;
            dragRef.current.pointerY = e.clientY;

            try {
                actor.setPointerCapture(e.pointerId);
            } catch {
                // Alguns ambientes sintéticos não suportam pointer capture
            }
        };

        const onPointerMove = (e: PointerEvent) => {
            if (!tracking || dragRef.current.pointerId !== e.pointerId) return;
            const now = performance.now();
            pushSample(e.clientX, e.clientY, now);

            const dist = Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY);
            if (!movedEnough && dist >= DRAG_THRESHOLD_PX) {
                movedEnough = true;
                dragRef.current.active = true;
                actor.classList.add('wr-drag');
                onGrabStart();
            }

            if (movedEnough) {
                const { vx, vy } = computeVelocity();
                dragRef.current.targetX = e.clientX + offsetX;
                dragRef.current.targetY = e.clientY + offsetY;
                dragRef.current.pointerY = e.clientY;
                dragRef.current.vx = vx;
                dragRef.current.vy = vy;
            }
        };

        const finishPointer = (e: PointerEvent) => {
            if (!tracking || dragRef.current.pointerId !== e.pointerId) return;
            tracking = false;
            dragRef.current.pointerId = null;

            try {
                if (actor.hasPointerCapture(e.pointerId)) actor.releasePointerCapture(e.pointerId);
            } catch {
                // Ignora se já liberado
            }

            if (movedEnough) {
                const { vx, vy } = computeVelocity();
                dragRef.current.active = false;
                dragRef.current.vx = 0;
                dragRef.current.vy = 0;
                actor.classList.remove('wr-drag');
                onDrop(vx, vy);
            } else {
                onClickTap();
            }
        };

        actor.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', finishPointer);
        window.addEventListener('pointercancel', finishPointer);

        return () => {
            actor.classList.remove('wr-drag');
            actor.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', finishPointer);
            window.removeEventListener('pointercancel', finishPointer);
        };
    }, [actorRef, disabled, dragRef, onGrabStart, onDrop, onClickTap]);
}
