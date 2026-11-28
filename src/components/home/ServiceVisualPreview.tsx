"use client";

import React from 'react';
import type { ServiceId } from '@/data/services';
import { WOLF_POSTURES } from '@/data/wolfGeometry';

const MIRA_WOLF = WOLF_POSTURES[2];

export default function ServiceVisualPreview({ id }: { id: ServiceId }) {
    if (id === 'lp') {
        return (
            <div className="flex flex-col gap-4 rounded-2xl bg-night border border-night-line p-5">
                <div className="flex items-center justify-between border-b border-night-rule pb-3">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-concept-yellow" aria-hidden="true" />
                        <span className="text-xs font-mono text-night-soft">arquitetura · landing-page.tsx</span>
                    </div>
                    <span className="text-[11px] font-montserrat font-bold uppercase tracking-wider text-concept-yellow rounded-full border border-concept-yellow/40 px-2 py-0.5">
                        Next.js · SEO · LGPD
                    </span>
                </div>

                <div className="rounded-xl border border-night-edge bg-night-card p-5 flex flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-montserrat uppercase tracking-[0.16em] text-concept-yellow font-bold">
                            Dobra Principal · Clareza Imediata
                        </span>
                        <span className="text-[11px] text-night-soft font-mono">80% respiro</span>
                    </div>
                    <div className="space-y-2">
                        <div className="h-3.5 w-4/5 rounded-full bg-white/90" />
                        <div className="h-2.5 w-3/5 bg-night-muted/50" />
                    </div>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                        <span className="px-4 py-2 rounded-full bg-concept-yellow text-concept-ink text-xs font-bold uppercase tracking-wider">
                            CTA Direto · WhatsApp
                        </span>
                        <span className="px-3 py-2 rounded-full border border-night-edge text-xs text-night-soft">
                            GA4 + Meta Pixel pós-consentimento
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-left">
                    {[
                        { k: 'Protótipo', v: 'Aprovado antes do código' },
                        { k: 'Mobile-first', v: 'Foco no celular do lead' },
                        { k: 'Rastreio', v: 'Cliques medidos no CRM' },
                    ].map((item) => (
                        <div key={item.k} className="rounded-xl border border-night-line bg-night-card p-3">
                            <span className="block font-montserrat text-[11px] font-bold uppercase tracking-wider text-concept-yellow">
                                {item.k}
                            </span>
                            <span className="block text-xs text-night-soft mt-1 leading-snug">{item.v}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (id === 'ia') {
        return (
            <div className="flex flex-col gap-3.5 rounded-2xl bg-night border border-night-line p-5">
                <div className="flex items-center justify-between border-b border-night-rule pb-3">
                    <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-concept-blue flex items-center justify-center font-poppins font-bold text-xs text-white">
                            IA
                        </span>
                        <div>
                            <span className="block text-sm font-semibold text-white">Recepcionista Concept</span>
                            <span className="block text-[11px] text-whatsapp">Atendimento contínuo · WhatsApp</span>
                        </div>
                    </div>
                    <span className="text-[11px] font-semibold text-concept-yellow rounded-full border border-concept-yellow/40 px-2.5 py-0.5">
                        24h / 7 dias
                    </span>
                </div>

                <div className="flex flex-col gap-2.5 py-1 text-xs sm:text-[13px]">
                    <div className="self-start max-w-[84%] rounded-2xl bg-night-card border border-night-line px-3.5 py-2.5 text-night-text">
                        Boa noite! Vocês têm horário disponível para avaliação nessa quinta?
                    </div>
                    <div className="self-end max-w-[88%] rounded-2xl bg-[#0A2568] border border-concept-electric/50 px-3.5 py-2.5 text-white">
                        Boa noite! Temos quinta às 14h ou às 17h30. Qual desses fica melhor para eu reservar na agenda?
                    </div>
                    <div className="self-start max-w-[75%] rounded-2xl bg-night-card border border-night-line px-3.5 py-2.5 text-night-text">
                        Quinta às 14h funciona perfeito.
                    </div>
                    <div className="self-end max-w-[88%] rounded-2xl bg-concept-blue px-3.5 py-2.5 text-white font-medium">
                        Reservado para quinta às 14h. Antes do horário eu te envio a confirmação por aqui.
                    </div>
                </div>
            </div>
        );
    }

    if (id === 'crm') {
        return (
            <div className="flex flex-col gap-3.5 rounded-2xl bg-night border border-night-line p-5">
                <div className="flex items-center justify-between border-b border-night-rule pb-3">
                    <span className="text-xs font-mono text-night-soft">concept-crm · funil-comercial</span>
                    <span className="text-xs font-semibold text-concept-yellow uppercase tracking-wider">Kanban + WhatsApp</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                        { step: '01 · Novo Lead', item: 'Origem: LP / Instagram', tag: 'Resposta imediata' },
                        { step: '02 · Proposta', item: 'Histórico + follow-up', tag: 'Alerta automático' },
                        { step: '03 · Fechado', item: 'Agenda + pós-venda', tag: 'Base reativável' },
                    ].map((col) => (
                        <div key={col.step} className="rounded-xl border border-night-line bg-night-card p-3.5 flex flex-col gap-2">
                            <span className="text-[11px] font-montserrat font-bold text-concept-yellow uppercase tracking-wider">
                                {col.step}
                            </span>
                            <strong className="font-poppins text-sm text-white leading-snug">{col.item}</strong>
                            <span className="text-xs text-night-muted border-t border-night-rule pt-2">{col.tag}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-concept-blue/25 border border-concept-electric/50 p-3.5 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-sm text-white font-medium">
                        Funil comercial, prospecção e automação de marketing no mesmo painel.
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-whatsapp flex-shrink-0" aria-hidden="true" />
                </div>
            </div>
        );
    }

    if (id === 'sistemas') {
        return (
            <div className="flex flex-col gap-3.5 rounded-2xl bg-night border border-night-line p-5">
                <div className="flex items-center justify-between border-b border-night-rule pb-3">
                    <span className="text-xs font-mono text-night-soft">arquitetura · full-stack sob medida</span>
                    <span className="text-xs font-semibold text-concept-sky uppercase tracking-wider">Operação Real</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                    {[
                        { title: 'E-commerce & Catálogo', desc: 'Checkout Pix/Cartão, frete e vitrine autoral' },
                        { title: 'Delivery & Caixa', desc: 'Pedidos em tempo real, estoque e fechamento' },
                        { title: 'Agendamento & Agenda', desc: 'Horários por profissional e painel interno' },
                        { title: 'Painéis & Controles', desc: 'Permissões por perfil, relatórios e banco isolado' },
                    ].map((mod) => (
                        <div key={mod.title} className="rounded-xl border border-night-line bg-night-card p-3.5 flex flex-col gap-1.5">
                            <span className="w-4 h-[2px] bg-concept-yellow" aria-hidden="true" />
                            <strong className="font-poppins text-sm text-white">{mod.title}</strong>
                            <span className="text-xs text-night-muted leading-relaxed">{mod.desc}</span>
                        </div>
                    ))}
                </div>

                <div className="rounded-xl border border-night-edge bg-night-card px-3.5 py-2.5 flex items-center justify-between text-xs text-night-soft">
                    <span>Exemplos reais: Adega Teles, Barbearia do Alemão, FTV Cubatão e Essence Wear</span>
                </div>
            </div>
        );
    }

    return (
        <div className="relative flex flex-col gap-4 rounded-2xl bg-concept-blue/15 border border-concept-electric/50 p-5 overflow-hidden">
            <div className="flex items-center justify-between border-b border-night-edge pb-3">
                <span className="text-xs font-montserrat font-bold uppercase tracking-[0.16em] text-concept-yellow">
                    Engenharia Integrada · 3 em 1
                </span>
                <span className="text-xs font-mono text-night-soft">Ciclo Completo</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-4 items-center">
                <ol className="flex flex-col gap-2.5">
                    {[
                        { n: '01', t: 'Landing Page Premium', d: 'Atrai e converte cliques em conversas.' },
                        { n: '02', t: 'Recepcionista IA 24/7', d: 'Responde, qualifica e agenda sem demora.' },
                        { n: '03', t: 'CRM Concept + Métricas', d: 'Organiza o funil, follow-ups e retorno.' },
                    ].map((node) => (
                        <li key={node.n} className="rounded-xl flex items-start gap-3 border border-night-edge bg-night/90 p-3">
                            <span className="font-montserrat text-xs font-bold text-concept-yellow pt-0.5">{node.n}</span>
                            <div>
                                <strong className="block font-poppins text-sm text-white">{node.t}</strong>
                                <span className="block text-xs text-night-muted">{node.d}</span>
                            </div>
                        </li>
                    ))}
                </ol>

                {/* Emblema Mira do Lobo-Guará conectando o ecossistema */}
                <div className="rounded-xl hidden sm:flex flex-col items-center justify-center border border-night-edge bg-night/80 p-3" aria-hidden="true">
                    <svg viewBox="0 0 400 300" className="w-28 h-24">
                        {MIRA_WOLF.facetPaths.map((d, i) => (
                            <path key={i} d={d} fill="none" stroke="#3D5BFF" strokeWidth="1.5" opacity="0.55" />
                        ))}
                        {MIRA_WOLF.basePaths.map((d, i) => (
                            <path key={i} d={d} fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        ))}
                        {MIRA_WOLF.accentPaths.map((d, i) => (
                            <path key={i} d={d} fill="none" stroke="#FCE026" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                        ))}
                    </svg>
                    <span className="font-montserrat text-[10px] font-bold tracking-[0.16em] uppercase text-concept-yellow mt-1">
                        Core Unificado
                    </span>
                </div>
            </div>
        </div>
    );
}
