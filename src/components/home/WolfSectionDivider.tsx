"use client";

import React, { useEffect, useRef, useState } from 'react';
import type { WolfPostureId } from '@/data/wolfGeometry';
import { useReducedMotion } from '@/lib/useReducedMotion';

interface WolfSectionDividerProps {
    postureId: WolfPostureId;
    chapterFrom: string;
    chapterTo: string;
    caption: string;
    direction?: 'ltr' | 'rtl';
}

/**
 * Ponte editorial limpa entre capítulos da página.
 * Atua como plataforma real (data-wolf-anchor) para o Lobo-Guará protagonista pousar,
 * sem duplicar silhuetas estáticas concorrentes.
 */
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

    useEffect(() => {
        if (reducedMotion) return;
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

    const trailWidth = reducedMotion ? 100 : Math.round(20 + progress * 80);

    return (
        <div
            ref={bandRef}
            aria-hidden="true"
            className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-20 lg:pt-24 select-none"
        >
            <div
                data-wolf-anchor={`bridge-${postureId}`}
                data-wolf-kind="container"
                data-wolf-pose="sit-side"
                data-wolf-align={direction === 'rtl' ? 'left' : 'right'}
                className="relative border-y border-night-line bg-night-card/55 rounded-2xl px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-hidden"
            >
                <div
                    className="pointer-events-none absolute left-0 bottom-0 h-[2px] bg-gradient-to-r from-concept-blue via-concept-electric to-concept-yellow transition-[width] duration-150"
                    style={{ width: `${trailWidth}%` }}
                />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4">
                    <span className="font-montserrat text-[11px] font-bold tracking-[0.18em] uppercase text-concept-yellow whitespace-nowrap">
                        {chapterFrom} → {chapterTo}
                    </span>
                    <span className="hidden sm:inline text-night-edge">·</span>
                    <span className="text-xs sm:text-sm text-night-muted">{caption}</span>
                </div>

                <span className="hidden md:inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-night-dim">
                    <span className="w-1.5 h-1.5 rounded-full bg-concept-yellow/80" />
                    Capítulo ativo
                </span>
            </div>
        </div>
    );
}
