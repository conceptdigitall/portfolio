"use client";

import React, { type ReactNode } from 'react';
import WhatsAppLink, { WhatsAppIcon } from './WhatsAppLink';
import { RESPONSE_PROMISE } from '@/lib/site';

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
            <H2>
                Direto, do <span data-wolf-phrase-target="processo-entrega">diagnóstico à entrega.</span>
            </H2>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {STEPS.map((s, i) => {
                const isLast = i === STEPS.length - 1;
                const isWolfStep = i === 2 || i === 4;
                return (
                    <li
                        key={s.title}
                        data-wolf-anchor={isWolfStep ? `processo-step-${i}` : undefined}
                        data-wolf-drop={!isWolfStep ? 'true' : undefined}
                        data-wolf-drop-id={!isWolfStep ? `processo-step-${i}` : undefined}
                        data-wolf-kind="step"
                        data-wolf-pose={isLast ? 'sit-front' : 'sit-side'}
                        data-wolf-align="center"
                        data-wolf-phrase="processo-entrega"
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

export const ContactCTA = () => (
    <section id="contato" className="scroll-mt-6 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-24 lg:pt-32 pb-24 lg:pb-32">
        <div
            data-wolf-anchor="contato-cta"
            data-wolf-kind="container"
            data-wolf-pose="sit-front"
            data-wolf-align="right"
            data-wolf-priority="high"
            data-wolf-phrase="contato-gargalo"
            className="relative bg-night-card border border-night-edge rounded-[28px] p-7 sm:p-10 lg:p-16 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 lg:gap-12 text-white overflow-hidden"
        >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 fine-grid opacity-35" />
            <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 bottom-0 w-[3px] bg-concept-yellow" />

            <div className="relative z-10 flex flex-col gap-6 max-w-[720px]">
                <Eyebrow>Próximo passo</Eyebrow>
                <H2 className="lg:text-[56px] leading-[1.04]">
                    Vamos resolver o <span data-wolf-phrase-target="contato-gargalo">gargalo do seu negócio.</span>
                </H2>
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
            </div>

            <div className="relative z-10 flex flex-col gap-2 lg:text-right border-t lg:border-t-0 border-night-line pt-5 lg:pt-0 w-full lg:w-auto">
                <span className="inline-flex lg:justify-end items-center gap-2 text-sm font-semibold text-white">
                    <span aria-hidden="true" className="w-2 h-2 rounded-full bg-whatsapp" />
                    {RESPONSE_PROMISE}
                </span>
                <span className="text-xs sm:text-sm text-night-muted">
                    Diagnóstico direto com quem projeta e constrói o sistema.
                </span>
            </div>
        </div>
    </section>
);
