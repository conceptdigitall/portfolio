"use client";

import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import WhatsAppLink, { WhatsAppIcon } from './WhatsAppLink';
import { AI_DEMO_HASH } from './AiReceptionistModal';
import { projects, nicheCount } from '@/data/portfolio';
import { WOLF_POSTURES } from '@/data/wolfGeometry';
import { useReducedMotion } from '@/lib/useReducedMotion';

type FullscreenVideo = HTMLVideoElement & { webkitRequestFullscreen?: () => void };

const HERO_WOLF = WOLF_POSTURES[0];

export default function HeroCinema() {
    const videoRef = useRef<FullscreenVideo>(null);
    const stageRef = useRef<HTMLElement>(null);
    const reducedMotion = useReducedMotion();
    const [playing, setPlaying] = useState(true);
    const [muted, setMuted] = useState(true);

    const clientCount = projects.filter((p) => p.client).length;
    const wolfMotion = !reducedMotion;

    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;
        if (reducedMotion) {
            v.pause();
            return;
        }
        v.muted = true;
        v.play()
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
    }, [reducedMotion]);

    const togglePlay = () => {
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) {
            v.play().then(() => setPlaying(true)).catch(() => {});
        } else {
            v.pause();
            setPlaying(false);
        }
    };

    const toggleMute = () => {
        const v = videoRef.current;
        if (!v) return;
        if (v.muted) {
            // Narração começa no segundo zero: reinicia ao ativar som para não perder a abertura.
            v.currentTime = 0;
            v.muted = false;
            setMuted(false);
            if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
        } else {
            v.muted = true;
            setMuted(true);
        }
    };

    const openFullscreen = () => {
        const v = videoRef.current;
        if (!v) return;
        if (v.muted) {
            v.currentTime = 0;
            v.muted = false;
            setMuted(false);
        }
        if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
        if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
        else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (!wolfMotion) return;
        const el = stageRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        el.style.setProperty('--hx', `${((x - 0.5) * 18).toFixed(1)}px`);
        el.style.setProperty('--hy', `${((y - 0.5) * 14).toFixed(1)}px`);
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
            className="relative min-h-[min(calc(100svh-84px),840px)] flex flex-col justify-between overflow-hidden border-b border-night-line bg-night"
        >
            {/* Palco de Vídeo Institucional Full-Bleed */}
            <div className="absolute inset-0 z-0 overflow-hidden bg-night">
                <video
                    ref={videoRef}
                    src="/film/concept-film.mp4"
                    poster="/film/concept-film-poster.jpg"
                    className="h-full w-full object-cover object-center scale-[1.01] opacity-70 lg:opacity-80"
                    playsInline
                    loop
                    muted
                    preload="metadata"
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onVolumeChange={() => setMuted(videoRef.current?.muted ?? true)}
                    aria-label="Filme institucional da Concept Digital apresentando sites, recepcionista de IA e CRM"
                />
                {/* Máscara editorial assimétrica para alto contraste WCAG AA no texto à esquerda */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#06081A] via-[#06081A]/95 via-48% to-[#06081A]/25"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#06081A] via-transparent to-[#06081A]/65"
                />
                {/* Grade arquitetônica fina do Brandbook */}
                <div aria-hidden="true" className="absolute inset-0 fine-grid opacity-45" />
            </div>

            {/* Lobo-guará geométrico reativo ao cursor ancorado no quadrante direito sem conflito com o rail */}
            <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute right-[10%] 2xl:right-[15%] bottom-[15%] z-10 w-[300px] xl:w-[360px] hero-wolf-parallax"
            >
                <svg viewBox="0 0 400 300" className="w-full h-auto overflow-visible">
                    <g opacity="0.34">
                        {HERO_WOLF.facetPaths.map((d, idx) => (
                            <path key={idx} d={d} fill="none" stroke="#3D5BFF" strokeWidth="1.4" />
                        ))}
                    </g>
                    <g opacity="0.72">
                        {HERO_WOLF.basePaths.map((d, idx) => (
                            <path
                                key={idx}
                                d={d}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="2.4"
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
                                strokeWidth="3.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        ))}
                    </g>
                    {HERO_WOLF.vertices.map(([vx, vy], i) => (
                        <circle key={i} cx={vx} cy={vy} r="2.5" fill="#FFFFFF" opacity="0.65" />
                    ))}
                    <circle cx={HERO_WOLF.focusPoint[0]} cy={HERO_WOLF.focusPoint[1]} r="4.5" fill="#FCE026" />
                </svg>
            </div>

            {/* Conteúdo Editorial Assimétrico */}
            <div className="relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-10 sm:pt-16 lg:pt-20 pb-10 flex-1 flex flex-col justify-center">
                <div className="max-w-[720px] flex flex-col gap-6 sm:gap-7">
                    {/* Selo editorial afiado */}
                    <div className="inline-flex items-center gap-2.5 self-start border border-night-edge bg-night/90 px-3.5 py-2 rounded-full max-w-full">
                        <span className="w-2 h-2 rounded-full bg-concept-yellow flex-shrink-0" aria-hidden="true" />
                        <span className="font-montserrat text-[10px] sm:text-xs font-bold tracking-[0.14em] sm:tracking-[0.18em] uppercase text-night-soft">
                            Concept Digital · Engenharia de Vendas
                        </span>
                    </div>

                    {/* Headline de alto impacto */}
                    <div className="flex flex-col gap-4 sm:gap-5">
                        <h1 className="font-poppins font-extrabold text-white text-[34px] sm:text-[52px] xl:text-[64px] leading-[1.04] tracking-[-0.03em]">
                            Ativos digitais que transformam acessos em{' '}
                            <span className="text-concept-yellow">clientes.</span>
                        </h1>
                        <p className="text-[15px] sm:text-lg lg:text-[19px] leading-relaxed text-night-soft max-w-[560px]">
                            Landing pages de alto padrão, recepcionista de IA no WhatsApp, CRM próprio e sistemas sob medida — projetados com precisão cirúrgica para resolver o gargalo comercial do seu negócio.
                        </p>
                    </div>

                    {/* CTAs principais alinhados em linha única no desktop */}
                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                        <WhatsAppLink
                            buttonId="hero_cinema_whatsapp"
                            thankYou
                            message="Olá! Vi o site da Concept Digital e quero conversar sobre qual solução faz mais sentido para o meu negócio."
                            className="group bg-concept-yellow text-concept-ink font-poppins font-bold text-[15px] sm:text-base px-6 min-h-[54px] rounded-full flex items-center justify-center gap-2.5 hover:bg-white transition-colors whitespace-nowrap"
                        >
                            <WhatsAppIcon className="w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110" />
                            <span>Falar no WhatsApp</span>
                        </WhatsAppLink>

                        <a
                            href="#servicos"
                            className="min-h-[54px] px-6 rounded-full bg-night/85 border border-night-edge hover:border-concept-yellow text-white font-semibold text-[15px] sm:text-base flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                        >
                            <span>Ver serviços</span>
                            <span aria-hidden="true" className="text-concept-yellow">↓</span>
                        </a>

                        <a
                            href={AI_DEMO_HASH}
                            className="min-h-[54px] px-4 rounded-full border border-transparent hover:border-night-edge text-night-soft hover:text-concept-yellow font-medium text-sm sm:text-[15px] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                        >
                            <span className="w-2 h-2 rounded-full bg-whatsapp flex-shrink-0" aria-hidden="true" />
                            <span>Testar IA ao vivo</span>
                        </a>
                    </div>
                </div>
            </div>

            {/* Barra Inferior: Controles do Filme (sem colidir com o ChatWidget flutuante) + Dados Reais */}
            <div className="relative z-20 border-t border-night-line bg-night/92">
                <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 lg:pr-64 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                    {/* Dados reais verificáveis pelo portfólio */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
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

                    {/* Controles acessíveis do vídeo institucional em linha única (WCAG 2.2.2) */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2" role="group" aria-label="Controles do filme institucional">
                        <button
                            type="button"
                            onClick={toggleMute}
                            className="min-h-[40px] px-3.5 rounded-full bg-concept-blue text-white hover:bg-concept-electric text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                        >
                            <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                {muted ? (
                                    <>
                                        <path d="M11 5 6 9H2v6h4l5 4V5z" />
                                        <path d="M22 9l-6 6M16 9l6 6" />
                                    </>
                                ) : (
                                    <>
                                        <path d="M11 5 6 9H2v6h4l5 4V5z" />
                                        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                                        <path d="M19 5a10 10 0 0 1 0 14" />
                                    </>
                                )}
                            </svg>
                            <span>{muted ? 'Assistir com som' : 'Silenciar filme'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={togglePlay}
                            className="min-h-[40px] px-3.5 rounded-full border border-night-edge bg-night-card text-night-soft hover:text-white hover:border-concept-yellow text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                        >
                            {playing ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                        </button>

                        <button
                            type="button"
                            onClick={openFullscreen}
                            className="min-h-[40px] px-3.5 rounded-full border border-night-edge bg-night-card text-night-soft hover:text-white hover:border-concept-yellow text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                        >
                            Tela cheia
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
