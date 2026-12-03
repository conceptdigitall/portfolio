"use client";

import React, { useEffect, useRef, useState } from 'react';
import { WOLF_POSTURES, type WolfPostureId } from '@/data/wolfGeometry';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { emitWolfMotionPause } from '@/lib/wolfTypes';

const SECTION_TO_POSTURE: { id: string; posture: WolfPostureId }[] = [
    { id: 'inicio', posture: 'vigilia' },
    { id: 'servicos', posture: 'passada' },
    { id: 'sistemas', posture: 'mira' },
    { id: 'projetos', posture: 'mira' },
    { id: 'processo', posture: 'assinatura' },
    { id: 'faq', posture: 'assinatura' },
    { id: 'contato', posture: 'assinatura' },
];

export default function WolfScrollRail() {
    const reducedMotion = useReducedMotion();
    const [activePosture, setActivePosture] = useState<WolfPostureId>('vigilia');
    const [scrollPct, setScrollPct] = useState(0);
    const [userPaused, setUserPaused] = useState<boolean | null>(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
    const progressBarRef = useRef<HTMLDivElement>(null);

    const motionPaused = userPaused ?? reducedMotion;
    const posture = WOLF_POSTURES.find((p) => p.id === activePosture) ?? WOLF_POSTURES[0];

    // Rastreia a seção visível via IntersectionObserver e progresso de rolagem com fallback seguro
    useEffect(() => {
        const supportsNativeScrollTimeline =
            typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()');

        let rafId = 0;
        const updateScroll = () => {
            rafId = 0;
            const scrollable = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
            setScrollPct(Math.round(ratio * 100));

            if (!supportsNativeScrollTimeline && progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${ratio})`;
            }
        };

        const onScroll = () => {
            if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
        };

        updateScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        const io = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
                if (!visible) return;
                const found = SECTION_TO_POSTURE.find((s) => s.id === visible.target.id);
                if (found) setActivePosture(found.posture);
            },
            { rootMargin: '-32% 0px -42% 0px', threshold: [0.1, 0.35, 0.6] }
        );

        SECTION_TO_POSTURE.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) io.observe(el);
        });

        return () => {
            window.removeEventListener('scroll', onScroll);
            if (rafId) window.cancelAnimationFrame(rafId);
            io.disconnect();
        };
    }, []);

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (motionPaused) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setTilt({
            rx: Number(((0.5 - y) * 14).toFixed(1)),
            ry: Number(((x - 0.5) * 16).toFixed(1)),
        });
    };

    const jumpTo = (targetId: string, nextPosture: WolfPostureId) => {
        setActivePosture(nextPosture);
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: motionPaused ? 'auto' : 'smooth' });
    };

    return (
        <>
            {/* Barra superior nativa de progresso (CSS Scroll-Driven + fallback JS no ref) */}
            <div aria-hidden="true" className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-night-rule/70 pointer-events-none">
                <div
                    ref={progressBarRef}
                    className={`h-full w-full origin-left bg-gradient-to-r from-concept-electric via-concept-blue to-concept-yellow ${
                        motionPaused ? '' : 'wolf-scroll-progress'
                    }`}
                />
            </div>

            {/* Guardião Lobo-Guará Flutuante — acompanha o scroll no desktop sem invadir a leitura */}
            <aside
                aria-label="Navegação interativa do lobo-guará por seção"
                className="hidden 2xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 w-[164px] flex-col gap-3 border border-night-edge bg-night/92 p-3.5 rounded-[28px] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)]"
            >
                <div className="flex items-center justify-between text-[10px] font-montserrat font-bold tracking-[0.14em] uppercase">
                    <span className="text-concept-yellow">{posture.code} · {posture.label}</span>
                    <span className="text-night-muted font-mono">{scrollPct}%</span>
                </div>

                {/* Palco 3D interativo do Lobo-Guará que muda de postura com o scroll */}
                <div
                    onPointerMove={handlePointerMove}
                    onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
                    className="rounded-xl relative h-[108px] border border-night-line bg-night-card flex items-center justify-center overflow-hidden perspective-1000"
                >
                    <svg
                        viewBox="0 0 400 300"
                        role="img"
                        aria-label={`Lobo-guará geométrico na postura ${posture.label} (${posture.chapter})`}
                        className="w-[136px] h-[98px] transition-transform duration-200 ease-out"
                        style={
                            motionPaused
                                ? undefined
                                : { transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }
                        }
                    >
                        {posture.facetPaths.map((d, i) => (
                            <path
                                key={`f-${posture.id}-${i}`}
                                d={d}
                                fill="none"
                                stroke="#3D5BFF"
                                strokeWidth="1.5"
                                opacity="0.55"
                            />
                        ))}
                        {posture.basePaths.map((d, i) => (
                            <path
                                key={`b-${posture.id}-${i}`}
                                d={d}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={motionPaused ? '' : 'wolf-morph-stroke'}
                            />
                        ))}
                        {posture.accentPaths.map((d, i) => (
                            <path
                                key={`a-${posture.id}-${i}`}
                                d={d}
                                fill="none"
                                stroke="#FCE026"
                                strokeWidth="4.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        ))}
                        <circle cx={posture.focusPoint[0]} cy={posture.focusPoint[1]} r="5" fill="#FCE026" />
                    </svg>
                </div>

                {/* Saltos rápidos entre capítulos */}
                <nav aria-label="Capítulos da página" className="flex flex-col gap-1">
                    {WOLF_POSTURES.map((item) => {
                        const on = item.id === activePosture;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpTo(item.targetId, item.id)}
                                className={`min-h-[30px] px-2.5 rounded-lg text-left text-[11px] font-medium flex items-center justify-between transition-colors ${
                                    on
                                        ? 'bg-night-raise text-white ring-1 ring-concept-yellow/60'
                                        : 'text-night-muted hover:text-white hover:bg-night-card'
                                }`}
                            >
                                <span>{item.chapter}</span>
                                <span className="font-mono text-[10px] text-concept-yellow">{item.code}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* Controle WCAG 2.2.2 para pausar animações sem aria-pressed conflitante */}
                <button
                    type="button"
                    onClick={() => {
                        const next = !motionPaused;
                        setUserPaused(next);
                        emitWolfMotionPause(next);
                    }}
                    className="rounded-full min-h-[32px] px-2 border border-night-edge text-[10px] font-montserrat font-semibold uppercase tracking-[0.12em] text-night-soft hover:text-concept-yellow hover:border-concept-yellow transition-colors"
                >
                    {motionPaused ? 'Ativar movimento' : 'Pausar movimento'}
                </button>
            </aside>
        </>
    );
}
