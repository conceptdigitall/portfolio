"use client";

import React, { useEffect, useRef, useState } from 'react';
import { WOLF_POSTURES, type WolfPostureId } from '@/data/wolfGeometry';
import { useReducedMotion } from '@/lib/useReducedMotion';

interface WolfSectionDividerProps {
    postureId: WolfPostureId;
    chapterFrom: string;
    chapterTo: string;
    caption: string;
    direction?: 'ltr' | 'rtl';
}

export default function WolfSectionDivider({
    postureId,
    chapterFrom,
    chapterTo,
    caption,
    direction = 'ltr',
}: WolfSectionDividerProps) {
    const bandRef = useRef<HTMLDivElement>(null);
    const reducedMotion = useReducedMotion();
    const [progress, setProgress] = useState(0.5);
    const [hovered, setHovered] = useState(false);

    const posture = WOLF_POSTURES.find((p) => p.id === postureId) ?? WOLF_POSTURES[1];

    useEffect(() => {
        if (reducedMotion) return;

        // Em navegadores com CSS view-timeline + animation-range, o movimento principal fica na thread do compositor.
        // Mantemos um observador leve apenas para atualizar o progresso de traço interativo e fallback.
        const el = bandRef.current;
        if (!el) return;

        let raf = 0;
        const measure = () => {
            raf = 0;
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const raw = (vh - rect.top) / (vh + rect.height);
            setProgress(Math.min(1, Math.max(0, raw)));
        };

        const onScroll = () => {
            if (!raf) raf = window.requestAnimationFrame(measure);
        };

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    measure();
                    window.addEventListener('scroll', onScroll, { passive: true });
                } else {
                    window.removeEventListener('scroll', onScroll);
                }
            },
            { threshold: 0 }
        );

        io.observe(el);
        return () => {
            io.disconnect();
            window.removeEventListener('scroll', onScroll);
            if (raf) window.cancelAnimationFrame(raf);
        };
    }, [reducedMotion]);

    const translatePct = reducedMotion
        ? 0
        : direction === 'ltr'
            ? (progress - 0.5) * 44
            : (0.5 - progress) * 44;

    const trailWidth = reducedMotion ? 100 : Math.round(18 + progress * 82);

    return (
        <div
            ref={bandRef}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            aria-hidden="true"
            className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-16 lg:pt-20 select-none overflow-hidden"
        >
            <div className="relative border-y border-night-line bg-night-card/60 px-5 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
                {/* Trilha cinética amarela desenhada com o scroll */}
                <div
                    className="pointer-events-none absolute left-0 bottom-0 h-[2px] bg-gradient-to-r from-concept-blue via-concept-electric to-concept-yellow transition-[width] duration-150"
                    style={{ width: `${trailWidth}%` }}
                />

                {/* Identificador de capítulo */}
                <div className="relative z-10 flex flex-col gap-1">
                    <span className="font-montserrat text-[11px] font-bold tracking-[0.18em] uppercase text-concept-yellow">
                        {chapterFrom} → {chapterTo}
                    </span>
                    <span className="text-xs sm:text-sm text-night-muted">{caption}</span>
                </div>

                {/* Palco do Lobo-Guará que desliza com o scroll e acende os vértices ao passar o cursor */}
                <div className="relative z-10 flex items-center justify-center sm:justify-end min-w-[200px] sm:min-w-[260px] h-[86px]">
                    <div
                        className={`transition-transform duration-150 ease-out will-change-transform ${
                            direction === 'rtl' ? 'wolf-scroll-glide-rtl' : 'wolf-scroll-glide-ltr'
                        }`}
                        style={{
                            transform: `translate3d(${translatePct}px, 0, 0) ${direction === 'rtl' ? 'scaleX(-1)' : ''}`,
                        }}
                    >
                        <svg viewBox="0 0 400 300" className="w-[144px] sm:w-[172px] h-auto overflow-visible">
                            {posture.facetPaths.map((d, idx) => (
                                <path
                                    key={idx}
                                    d={d}
                                    fill="none"
                                    stroke="#3D5BFF"
                                    strokeWidth="1.5"
                                    opacity={hovered ? 0.8 : 0.35}
                                    className="transition-opacity duration-300"
                                />
                            ))}
                            {posture.basePaths.map((d, idx) => (
                                <path
                                    key={idx}
                                    d={d}
                                    fill="none"
                                    stroke="#FFFFFF"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    opacity={hovered ? 1 : 0.78}
                                    className="transition-opacity duration-300"
                                />
                            ))}
                            {posture.accentPaths.map((d, idx) => (
                                <path
                                    key={idx}
                                    d={d}
                                    fill="none"
                                    stroke="#FCE026"
                                    strokeWidth={hovered ? '4.5' : '3.6'}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="transition-all duration-300"
                                />
                            ))}
                            {posture.vertices.map(([vx, vy], i) => (
                                <circle
                                    key={i}
                                    cx={vx}
                                    cy={vy}
                                    r={hovered ? 3.4 : 2.2}
                                    fill={hovered ? '#FCE026' : '#FFFFFF'}
                                    opacity={hovered ? 0.95 : 0.45}
                                    className="transition-all duration-300"
                                />
                            ))}
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
}
