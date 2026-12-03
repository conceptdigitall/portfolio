"use client";

import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import WhatsAppLink, { WhatsAppIcon } from './WhatsAppLink';
import { AI_DEMO_HASH } from './AiReceptionistModal';
import HeroFilmModal from './HeroFilmModal';
import { projects, nicheCount } from '@/data/portfolio';
import { WOLF_POSTURES } from '@/data/wolfGeometry';
import { useReducedMotion } from '@/lib/useReducedMotion';

const HERO_WOLF = WOLF_POSTURES[0];

export default function HeroCinema() {
    const previewRef = useRef<HTMLVideoElement>(null);
    const stageRef = useRef<HTMLElement>(null);
    const reducedMotion = useReducedMotion();
    const [playing, setPlaying] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);

    const clientCount = projects.filter((p) => p.client).length;
    const wolfMotion = !reducedMotion;

    useEffect(() => {
        const v = previewRef.current;
        if (!v) return;
        if (reducedMotion || modalOpen) {
            v.pause();
            return;
        }
        v.muted = true;
        v.play()
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
    }, [reducedMotion, modalOpen]);

    const togglePreviewPlay = () => {
        const v = previewRef.current;
        if (!v) return;
        if (v.paused) {
            v.play().then(() => setPlaying(true)).catch(() => {});
        } else {
            v.pause();
            setPlaying(false);
        }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (!wolfMotion) return;
        const el = stageRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        el.style.setProperty('--hx', `${((x - 0.5) * 14).toFixed(1)}px`);
        el.style.setProperty('--hy', `${((y - 0.5) * 10).toFixed(1)}px`);
    };

    const handlePointerLeave = () => {
        const el = stageRef.current;
        if (!el) return;
        el.style.setProperty('--hx', '0px');
        el.style.setProperty('--hy', '0px');
    };

    return (
        <section
            id="inicio"
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{ '--hx': '0px', '--hy': '0px' } as CSSProperties}
            className="relative min-h-[min(calc(100svh-84px),860px)] flex flex-col justify-between overflow-hidden border-b border-night-line bg-night"
        >
            {/* Fundo limpo Brandbook + grade arquitetônica sutil */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-night">
                <div className="absolute inset-0 fine-grid opacity-45" />
                <div className="absolute -top-24 right-[-6%] w-[520px] h-[520px] rounded-full bg-concept-blue/12 blur-3xl" />
            </div>

            {/* Marca d'água geométrica discreta do lobo-guará no fundo */}
            <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute right-[4%] top-[10%] z-0 w-[340px] opacity-[0.16] hero-wolf-parallax"
            >
                <svg viewBox="0 0 400 300" className="w-full h-auto overflow-visible">
                    <g opacity="0.4">
                        {HERO_WOLF.facetPaths.map((d, idx) => (
                            <path key={idx} d={d} fill="none" stroke="#3D5BFF" strokeWidth="1.4" />
                        ))}
                    </g>
                    <g opacity="0.75">
                        {HERO_WOLF.basePaths.map((d, idx) => (
                            <path
                                key={idx}
                                d={d}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={wolfMotion ? 'wolf-breathe' : ''}
                            />
                        ))}
                    </g>
                    <g>
                        {HERO_WOLF.accentPaths.map((d, idx) => (
                            <path
                                key={idx}
                                d={d}
                                fill="none"
                                stroke="#FCE026"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        ))}
                    </g>
                </svg>
            </div>

            {/* Palco Split: Esquerda Editorial | Direita Showreel 16:9 sem corte */}
            <div className="relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-16 xl:px-20 pt-8 sm:pt-12 lg:pt-14 pb-8 lg:pb-10 flex-1 flex items-center">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 sm:gap-10 xl:gap-12 w-full">
                    {/* Coluna Editorial */}
                    <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-6">
                        <div
                            data-wolf-anchor="hero-badge"
                            data-wolf-kind="card"
                            data-wolf-pose="sit-front"
                            data-wolf-align="right"
                            data-wolf-hero="true"
                            data-wolf-phrase="hero-clientes"
                            className="inline-flex items-center gap-2.5 self-start border border-night-edge bg-night-card/90 px-3.5 py-2 rounded-full max-w-full"
                        >
                            <span className="w-2 h-2 rounded-full bg-concept-yellow flex-shrink-0" aria-hidden="true" />
                            <span className="font-montserrat text-[10px] sm:text-xs font-bold tracking-[0.14em] sm:tracking-[0.18em] uppercase text-night-soft">
                                Concept Digital · Sites, Sistemas &amp; Apps
                            </span>
                        </div>

                        <div className="flex flex-col gap-3.5 sm:gap-4">
                            <h1 className="font-poppins font-extrabold text-white text-[34px] sm:text-[48px] xl:text-[58px] leading-[1.05] tracking-[-0.03em]">
                                Ativos digitais{' '}
                                <span
                                    data-wolf-anchor="hero-word-que"
                                    data-wolf-kind="word"
                                    data-wolf-pose="sit-front"
                                    data-wolf-align="center"
                                    data-wolf-hero="true"
                                    data-wolf-priority="high"
                                    data-wolf-mobile="false"
                                    data-wolf-phrase="hero-clientes"
                                >
                                    que
                                </span>{' '}
                                transformam acessos em{' '}
                                <span data-wolf-phrase-target="hero-clientes" className="text-concept-yellow">
                                    clientes.
                                </span>
                            </h1>
                            <p className="text-[15px] sm:text-base xl:text-[18px] leading-relaxed text-night-soft max-w-[560px]">
                                Aplicativos sob medida, sistemas e CRM próprio, recepcionista de IA no WhatsApp e sites de alta conversão — engenharia digital completa para operar e escalar o seu negócio.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                            <WhatsAppLink
                                buttonId="hero_cinema_whatsapp"
                                thankYou
                                message="Olá! Vi o site da Concept Digital e quero conversar sobre qual solução faz mais sentido para o meu negócio."
                                className="group bg-concept-yellow text-concept-ink font-poppins font-bold text-[15px] sm:text-base px-6 min-h-[52px] rounded-full flex items-center justify-center gap-2.5 hover:bg-white transition-colors whitespace-nowrap"
                            >
                                <WhatsAppIcon className="w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110" />
                                <span>Falar no WhatsApp</span>
                            </WhatsAppLink>

                            <a
                                href="#servicos"
                                className="min-h-[52px] px-5 rounded-full bg-night-card/90 border border-night-edge hover:border-concept-yellow text-white font-semibold text-[15px] sm:text-base flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                            >
                                <span>Ver serviços</span>
                                <span aria-hidden="true" className="text-concept-yellow">↓</span>
                            </a>

                            <a
                                href={AI_DEMO_HASH}
                                className="min-h-[52px] px-4 rounded-full border border-transparent hover:border-night-edge text-night-soft hover:text-concept-yellow font-medium text-sm sm:text-[15px] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                            >
                                <span className="w-2 h-2 rounded-full bg-whatsapp flex-shrink-0" aria-hidden="true" />
                                <span>Testar IA ao vivo</span>
                            </a>
                        </div>
                    </div>

                    {/* Coluna Showreel 16:9 (sempre 16:9 íntegro no desktop e no mobile) */}
                    <div className="lg:col-span-6 w-full">
                        <div
                            data-wolf-drop="true"
                            data-wolf-drop-id="hero-showreel"
                            data-wolf-kind="container"
                            data-wolf-pose="sit-front"
                            data-wolf-align="center"
                            data-wolf-phrase="hero-clientes"
                            className="rounded-2xl border border-night-edge bg-[#0A0F24] shadow-[0_28px_72px_rgba(0,0,0,0.65)] overflow-hidden"
                        >
                            <div className="relative aspect-video w-full bg-night group">
                                <video
                                    ref={previewRef}
                                    src="/film/concept-film.mp4"
                                    poster="/film/concept-film-poster.jpg"
                                    className="h-full w-full object-contain"
                                    playsInline
                                    loop
                                    muted
                                    preload="metadata"
                                    onPlay={() => setPlaying(true)}
                                    onPause={() => setPlaying(false)}
                                    aria-label="Prévia do showreel da Concept Digital apresentando aplicativos, CRM e sites reais"
                                />
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(true)}
                                    aria-label="Assistir ao filme completo com som"
                                    className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/30 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-concept-yellow"
                                >
                                    <span className="flex items-center gap-2.5 rounded-full bg-concept-yellow text-concept-ink font-poppins font-bold text-xs sm:text-sm px-4 sm:px-5 py-2.5 sm:py-3 shadow-[0_12px_36px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform">
                                        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" fill="currentColor" aria-hidden="true">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                        <span>Assistir com som · 1:07</span>
                                    </span>
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-night-line bg-[#0D132B] px-3.5 sm:px-4 py-2.5">
                                <div className="flex items-center gap-2 text-xs text-night-soft font-medium">
                                    <span className="w-2 h-2 rounded-full bg-concept-yellow" aria-hidden="true" />
                                    <span>Showreel 2026 · Apps, CRM &amp; Sites reais</span>
                                </div>
                                <div className="flex items-center gap-2" role="group" aria-label="Controles do showreel">
                                    <button
                                        type="button"
                                        onClick={togglePreviewPlay}
                                        className="min-h-[34px] px-3 rounded-full border border-night-edge bg-night text-night-soft hover:text-white hover:border-concept-yellow text-xs font-medium transition-colors"
                                    >
                                        {playing ? 'Pausar prévia' : 'Retomar prévia'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(true)}
                                        className="min-h-[34px] px-3 rounded-full bg-concept-blue text-white hover:bg-concept-electric text-xs font-semibold transition-colors"
                                    >
                                        Tela cheia
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Barra Inferior: Dados Reais Verificáveis do Portfólio */}
            <div className="relative z-20 border-t border-night-line bg-night/95">
                <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-16 xl:px-20 lg:pr-64 py-4 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs sm:text-sm">
                    <div className="flex items-baseline gap-2">
                        <strong className="font-poppins text-lg sm:text-xl font-bold text-white">{projects.length}</strong>
                        <span className="text-night-muted">ativos no portfólio</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <strong className="font-poppins text-lg sm:text-xl font-bold text-concept-yellow">{clientCount}</strong>
                        <span className="text-night-muted">clientes em operação real</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <strong className="font-poppins text-lg sm:text-xl font-bold text-white">{nicheCount}</strong>
                        <span className="text-night-muted">nichos atendidos</span>
                    </div>
                </div>
            </div>

            <HeroFilmModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </section>
    );
}
