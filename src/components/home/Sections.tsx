"use client";

import React, { useState, type ReactNode } from 'react';
import WhatsAppLink, { WhatsAppIcon } from './WhatsAppLink';
import { RESPONSE_PROMISE } from '@/lib/site';
import { WOLF_POSTURES } from '@/data/wolfGeometry';

const SIGNATURE_WOLF = WOLF_POSTURES[3];

const Eyebrow = ({ children }: { children: ReactNode }) => (
    <span className="font-montserrat text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-concept-yellow">
        {children}
    </span>
);

const H2 = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
    <h2 className={`font-poppins text-[32px] sm:text-5xl lg:text-[54px] font-bold leading-[1.06] tracking-[-0.02em] ${className}`}>
        {children}
    </h2>
);

const STEPS = [
    { title: 'Diagnóstico', text: 'Entendemos o gargalo de vendas, atendimento ou operação do seu negócio.' },
    { title: 'Protótipo visual', text: 'Você aprova a direção visual e a estrutura antes de uma linha de código.' },
    { title: 'Desenvolvimento', text: 'Engenharia full-stack moderna, rápida e preparada para crescer.' },
    { title: 'Entrega e onboarding', text: 'Publicamos no ar e mostramos na prática como operar cada recurso.' },
    { title: 'Evolução contínua', text: 'Plano mensal opcional de manutenção, segurança, SEO e novas melhorias.' },
];

export const Process = () => (
    <section id="processo" className="scroll-mt-6 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-20 lg:pt-28 flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-3.5">
            <Eyebrow>Processo</Eyebrow>
            <H2>Direto, do diagnóstico à entrega.</H2>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {STEPS.map((s, i) => {
                const isLast = i === STEPS.length - 1;
                return (
                    <li
                        key={s.title}
                        className={`flex flex-col gap-3 pt-5 ${isLast ? 'border-t-2 border-concept-yellow' : 'border-t border-night-edge'}`}
                    >
                        <span className={`font-montserrat text-xs font-bold tracking-[0.16em] ${isLast ? 'text-concept-yellow' : 'text-concept-sky'}`}>
                            {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="font-poppins text-[20px] font-semibold text-white">{s.title}</span>
                        <span className="text-[15px] leading-relaxed text-night-muted">{s.text}</span>
                    </li>
                );
            })}
        </ol>
    </section>
);

export const ContactCTA = () => {
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
    const [active, setActive] = useState(false);

    const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setTilt({
            rx: Number(((0.5 - y) * 10).toFixed(1)),
            ry: Number(((x - 0.5) * 12).toFixed(1)),
        });
    };

    return (
        <section id="contato" className="scroll-mt-6 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-24 lg:pt-32 pb-24 lg:pb-32">
            <div
                onPointerEnter={() => setActive(true)}
                onPointerLeave={() => {
                    setActive(false);
                    setTilt({ rx: 0, ry: 0 });
                }}
                onPointerMove={handleMove}
                className="relative bg-night-card border border-night-edge rounded-[28px] p-7 sm:p-10 lg:p-16 flex flex-col lg:flex-row justify-between items-center gap-10 lg:gap-12 text-white overflow-hidden"
            >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 fine-grid opacity-35" />
                <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 bottom-0 w-[3px] bg-concept-yellow" />

                <div className="relative z-10 flex flex-col gap-6 max-w-[680px]">
                    <Eyebrow>Próximo passo</Eyebrow>
                    <H2 className="lg:text-[56px] leading-[1.04]">Vamos resolver o gargalo do seu negócio.</H2>
                    <p className="text-base lg:text-lg leading-relaxed text-night-muted">
                        Uma conversa objetiva para entender o momento da sua empresa e desenhar a estrutura digital mais adequada.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3.5 mt-2">
                        <WhatsAppLink
                            buttonId="whatsapp_contact"
                            thankYou
                            className="bg-concept-yellow text-concept-ink font-poppins font-bold text-base sm:text-[17px] pl-5 pr-7 min-h-[58px] rounded-full flex items-center justify-center gap-2.5 hover:bg-white transition-colors"
                        >
                            <WhatsAppIcon className="w-[22px] h-[22px]" />
                            Falar no WhatsApp
                        </WhatsAppLink>
                        <a
                            href="#servicos"
                            className="text-white font-semibold text-base sm:text-[17px] px-7 min-h-[58px] rounded-full border border-night-edge flex items-center justify-center hover:border-concept-yellow hover:text-concept-yellow transition-colors"
                        >
                            Rever serviços
                        </a>
                    </div>
                    <span className="flex items-center gap-2 text-sm text-night-soft">
                        <span aria-hidden="true" className="w-2 h-2 rounded-full bg-whatsapp" />
                        {RESPONSE_PROMISE}.
                    </span>
                </div>

                {/* Lobo-guará Assinatura interativo no CTA */}
                <div className="relative z-10 w-[250px] h-[195px] lg:w-[340px] lg:h-[260px] flex-shrink-0 flex items-center justify-center perspective-1000">
                    <svg
                        viewBox="0 0 400 300"
                        role="img"
                        aria-label="Lobo-guará geométrico da Concept Digital em postura de assinatura"
                        className="w-full h-full transition-transform duration-200 ease-out"
                        style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
                    >
                        {SIGNATURE_WOLF.facetPaths.map((d, i) => (
                            <path
                                key={i}
                                d={d}
                                fill="none"
                                stroke="#3D5BFF"
                                strokeWidth="1.5"
                                opacity={active ? 0.75 : 0.4}
                                className="transition-opacity duration-300"
                            />
                        ))}
                        {SIGNATURE_WOLF.basePaths.map((d, i) => (
                            <path
                                key={i}
                                d={d}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={`wolf-draw ${i > 0 ? `wolf-d${Math.min(i + 1, 5)}` : ''}`}
                            />
                        ))}
                        {SIGNATURE_WOLF.accentPaths.map((d, i) => (
                            <path
                                key={i}
                                d={d}
                                fill="none"
                                stroke="#FCE026"
                                strokeWidth={active ? '4.4' : '3.6'}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="transition-all duration-300"
                            />
                        ))}
                        {SIGNATURE_WOLF.vertices.map(([vx, vy], i) => (
                            <circle
                                key={i}
                                cx={vx}
                                cy={vy}
                                r={active ? 3.5 : 2.3}
                                fill={active ? '#FCE026' : '#FFFFFF'}
                                opacity={active ? 0.95 : 0.45}
                                className="transition-all duration-300"
                            />
                        ))}
                    </svg>
                </div>
            </div>
        </section>
    );
};
