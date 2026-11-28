"use client";

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import ManedWolfSvg from './ManedWolfSvg';

/** Atraso para o lobo "surgir" da esquerda depois que o hero aparece */
const ENTRY_DELAY_MS = 700;
/** A partir de 93% da rolagem o lobo deixa o site pela direita */
const EXIT_START = 0.93;
const EASE = 0.085;
const MAX_STEP = 16;

/**
 * Lobo-guará que acompanha a leitura: entra pela esquerda no hero, avança
 * proporcionalmente ao scroll, vira de lado quando o usuário sobe a página
 * e sai pela direita no fim do site. Decorativo (aria-hidden) e desligado
 * com prefers-reduced-motion (WCAG 2.3.3).
 */
export default function WolfRunner() {
    const reduced = useReducedMotion();
    const actorRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const actor = actorRef.current;
        const flip = flipRef.current;
        if (reduced || !actor || !flip) return;

        let current = -actor.offsetWidth - 48;
        let target = current;
        let armed = false;
        let running = false;
        let facingLeft = false;
        let raf = 0;

        const apply = () => {
            actor.style.transform = `translate3d(${current.toFixed(1)}px, 0, 0)`;
        };

        const setRunning = (next: boolean) => {
            if (next === running) return;
            running = next;
            actor.classList.toggle('wr-run', next);
        };

        const computeTarget = () => {
            if (!armed) return;
            const vw = window.innerWidth;
            const w = actor.offsetWidth;
            const margin = Math.max(16, vw * 0.04);
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            const p = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
            const start = margin;
            const end = vw - w - margin;
            target =
                p <= EXIT_START
                    ? start + (end - start) * (p / EXIT_START)
                    : end + (vw + 48 - end) * ((p - EXIT_START) / (1 - EXIT_START));
        };

        const tick = () => {
            raf = 0;
            const delta = target - current;
            if (Math.abs(delta) < 0.5) {
                current = target;
                setRunning(false);
                apply();
                return;
            }
            current += Math.max(-MAX_STEP, Math.min(MAX_STEP, delta * EASE));
            const left = delta < 0;
            if (left !== facingLeft) {
                facingLeft = left;
                flip.classList.toggle('wr-left', left);
            }
            setRunning(Math.abs(delta) > 2);
            apply();
            raf = window.requestAnimationFrame(tick);
        };

        const wake = () => {
            computeTarget();
            if (!raf) raf = window.requestAnimationFrame(tick);
        };

        apply();
        const timer = window.setTimeout(() => {
            armed = true;
            wake();
        }, ENTRY_DELAY_MS);
        window.addEventListener('scroll', wake, { passive: true });
        window.addEventListener('resize', wake);

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('scroll', wake);
            window.removeEventListener('resize', wake);
            if (raf) window.cancelAnimationFrame(raf);
        };
    }, [reduced]);

    if (reduced) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-[92px] lg:bottom-[108px] z-30 h-[96px] overflow-hidden"
        >
            <div
                ref={actorRef}
                className="absolute left-0 bottom-0 w-[104px] sm:w-[128px] will-change-transform"
                style={{ transform: 'translate3d(-220px, 0, 0)' }}
            >
                <div ref={flipRef} className="wr-flip">
                    <ManedWolfSvg />
                </div>
            </div>
        </div>
    );
}
