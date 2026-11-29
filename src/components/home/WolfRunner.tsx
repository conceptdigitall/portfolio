"use client";

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import {
    computeScrollTargetX,
    findActiveLedge,
    pickPatrolX,
    type WolfLedge,
    type WolfMode,
} from '@/lib/wolfBrain';
import ManedWolfSvg from './ManedWolfSvg';
import './wolf-runner.css';

const ENTRY_DELAY_MS = 650;
const EXIT_START = 0.93;
const JUMP_DURATION_MS = 560;
const MODE_CLASSES: WolfMode[] = ['idle', 'walk', 'run', 'jump', 'lie'];

interface JumpState {
    active: boolean;
    startTime: number;
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    arcHeight: number;
}

/**
 * Lobo-guará vivo que acompanha o usuário pelo portfólio (desktop e mobile):
 * - Surge pela esquerda no hero
 * - Caminha, patrulha de um lado ao outro e deita nas bordas das seções
 * - Pula em arco de uma seção para outra quando o usuário navega
 * - Reage com um pulo animado ao clicar/tocar nele
 * - Despede-se saindo pela direita no fim da página
 * Respeita prefers-reduced-motion (WCAG 2.3.3).
 */
export default function WolfRunner() {
    const reduced = useReducedMotion();
    const actorRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);
    const hopTriggerRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        const actor = actorRef.current;
        const flip = flipRef.current;
        if (reduced || !actor || !flip) return;

        const getRatio = () => {
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            return scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        };

        let armed = false;
        let ledge: WolfLedge = findActiveLedge(window.innerWidth, window.innerHeight, actor.offsetWidth);
        let x = -actor.offsetWidth - 52;
        let y = ledge.y;
        let targetX = x;
        let facingLeft = false;
        let mode: WolfMode = 'idle';
        let lastScrollAt = 0;
        let nextActionAt = performance.now() + 2600;
        let patrolCount = 0;
        let exited = false;
        let raf = 0;

        const jump: JumpState = {
            active: false,
            startTime: 0,
            fromX: x,
            fromY: y,
            toX: x,
            toY: y,
            arcHeight: 64,
        };

        const setMode = (next: WolfMode) => {
            if (next === mode) return;
            mode = next;
            MODE_CLASSES.forEach((m) => actor.classList.toggle(`wr-${m}`, m === next));
        };

        const setFacing = (left: boolean) => {
            if (left === facingLeft) return;
            facingLeft = left;
            flip.classList.toggle('wr-left', left);
        };

        const startJump = (toX: number, toY: number, now: number, minArc = 52) => {
            const dy = Math.abs(toY - y);
            jump.active = true;
            jump.startTime = now;
            jump.fromX = x;
            jump.fromY = y;
            jump.toX = toX;
            jump.toY = toY;
            jump.arcHeight = Math.min(130, Math.max(minArc, dy * 0.42 + 46));
            if (Math.abs(toX - x) > 4) setFacing(toX < x);
            setMode('jump');
        };

        const applyTransform = () => {
            const h = actor.offsetHeight || 68;
            actor.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - h).toFixed(1)}px, 0)`;
        };

        const syncWithScroll = (now: number) => {
            if (!armed) return;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const ratio = getRatio();
            const nextLedge = findActiveLedge(vw, vh, actor.offsetWidth);
            const nextX = computeScrollTargetX(ratio, nextLedge, vw, EXIT_START);
            exited = ratio >= EXIT_START;

            const changedLedge = nextLedge.id !== ledge.id && Math.abs(nextLedge.y - y) > 26;
            ledge = nextLedge;
            targetX = nextX;

            if (changedLedge && !exited) {
                startJump(nextX, nextLedge.y, now);
            } else if (!jump.active) {
                y += (nextLedge.y - y) * 0.35;
            }
        };

        const tick = (now: number) => {
            if (armed) {
                if (jump.active) {
                    const t = Math.min(1, (now - jump.startTime) / JUMP_DURATION_MS);
                    const ease = 1 - Math.pow(1 - t, 3);
                    x = jump.fromX + (jump.toX - jump.fromX) * ease;
                    const baseY = jump.fromY + (jump.toY - jump.fromY) * ease;
                    y = baseY - 4 * jump.arcHeight * t * (1 - t);
                    if (t >= 1) {
                        jump.active = false;
                        x = jump.toX;
                        y = jump.toY;
                        setMode('idle');
                        nextActionAt = now + 1500;
                    }
                } else {
                    const recentlyScrolled = now - lastScrollAt < 950;
                    if (!recentlyScrolled) {
                        const liveLedge = findActiveLedge(window.innerWidth, window.innerHeight, actor.offsetWidth);
                        ledge = liveLedge;
                        y += (ledge.y - y) * 0.14;
                    }

                    const delta = targetX - x;
                    const dist = Math.abs(delta);
                    const speedCap = recentlyScrolled || exited ? 14 : 3.2;
                    const factor = recentlyScrolled || exited ? 0.095 : 0.045;

                    if (dist > 1.2) {
                        const step = Math.sign(delta) * Math.min(speedCap, Math.max(0.8, dist * factor));
                        x += step;
                        setFacing(delta < 0);
                        setMode(recentlyScrolled || exited || dist > 110 ? 'run' : 'walk');
                    } else {
                        x = targetX;
                        if (exited) {
                            setMode('idle');
                        } else if (mode === 'run' || mode === 'walk') {
                            setMode('idle');
                            nextActionAt = now + 1400 + Math.random() * 1100;
                        } else if (now >= nextActionAt) {
                            // Ciclo autônomo: passeia de um lado ao outro e depois deita na borda
                            if (mode === 'lie') {
                                patrolCount = 0;
                                targetX = pickPatrolX(x, ledge);
                                setMode('walk');
                            } else if (patrolCount < 2) {
                                patrolCount += 1;
                                targetX = pickPatrolX(x, ledge);
                                setMode('walk');
                            } else {
                                setMode('lie');
                                nextActionAt = now + 5200 + Math.random() * 2400;
                            }
                        }
                    }
                }
            }

            applyTransform();
            raf = window.requestAnimationFrame(tick);
        };

        const onScroll = () => {
            const now = performance.now();
            lastScrollAt = now;
            patrolCount = 0;
            nextActionAt = now + 2400;
            syncWithScroll(now);
        };

        hopTriggerRef.current = () => {
            if (!armed || exited || jump.active) return;
            const now = performance.now();
            const hopX = pickPatrolX(x, ledge);
            targetX = hopX;
            patrolCount = 0;
            startJump(hopX, ledge.y, now, 68);
        };

        setMode('idle');
        applyTransform();
        raf = window.requestAnimationFrame(tick);

        const entryTimer = window.setTimeout(() => {
            armed = true;
            lastScrollAt = performance.now();
            syncWithScroll(lastScrollAt);
        }, ENTRY_DELAY_MS);

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            hopTriggerRef.current = null;
            window.clearTimeout(entryTimer);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (raf) window.cancelAnimationFrame(raf);
        };
    }, [reduced]);

    if (reduced) return null;

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            <div
                ref={actorRef}
                onClick={() => hopTriggerRef.current?.()}
                className="pointer-events-auto cursor-pointer absolute left-0 top-0 w-[72px] sm:w-[108px] will-change-transform select-none"
                style={{ transform: 'translate3d(-220px, 600px, 0)' }}
            >
                <div ref={flipRef} className="wr-flip">
                    <ManedWolfSvg />
                </div>
            </div>
        </div>
    );
}
