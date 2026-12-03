"use client";

import React, { useRef, useState } from 'react';
import WhatsAppLink, { WhatsAppIcon } from './WhatsAppLink';
import { CONCEPT_SERVICES, type ServiceId } from '@/data/services';
import ServiceVisualPreview from './ServiceVisualPreview';
import { RESPONSE_PROMISE } from '@/lib/site';

export default function ServicesShowcase() {
    const [selectedId, setSelectedId] = useState<ServiceId>('lp');
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const activeIndex = CONCEPT_SERVICES.findIndex((item) => item.id === selectedId);

    const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
        const last = CONCEPT_SERVICES.length - 1;
        let nextIdx: number | null = null;

        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIdx = idx === last ? 0 : idx + 1;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextIdx = idx === 0 ? last : idx - 1;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = last;

        if (nextIdx !== null) {
            e.preventDefault();
            setSelectedId(CONCEPT_SERVICES[nextIdx].id);
            tabRefs.current[nextIdx]?.focus();
            window.dispatchEvent(new CustomEvent('concept:wolf-nudge'));
        }
    };

    return (
        <section
            id="servicos"
            className="scroll-mt-6 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-20 lg:pt-28"
        >
            {/* Cabeçalho Editorial */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-night-line">
                <div className="flex flex-col gap-3.5 max-w-[780px]">
                    <span className="font-montserrat text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-concept-yellow">
                        Nossos Serviços · 05 Frentes
                    </span>
                    <h2 className="font-poppins text-[32px] sm:text-5xl lg:text-[54px] font-bold leading-[1.06] tracking-[-0.02em] text-white">
                        <span data-wolf-phrase-target="servicos-engenharia">Engenharia de vendas</span> sob medida, do primeiro clique ao sistema rodando.
                    </h2>
                </div>
                <p className="text-base sm:text-[17px] leading-relaxed text-night-muted max-w-[440px]">
                    Escolha a frente que resolve a sua dor imediata ou conecte todas no Ecossistema Integrado. Sem templates genéricos, sem ferramentas soltas.
                </p>
            </div>

            {/* Matriz Assimétrica: Trilho de Seleção (Esquerda) + Palco Interativo (Direita) */}
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,4.2fr)_minmax(0,7.8fr)] gap-6 lg:gap-8 items-start">
                {/* Tablist vertical no desktop / scroll horizontal no mobile */}
                <div
                    role="tablist"
                    aria-label="Frentes de serviço da Concept Digital"
                    data-wolf-drop="true"
                    data-wolf-drop-id="servicos-tablist"
                    data-wolf-kind="container"
                    data-wolf-pose="sit-side"
                    data-wolf-align="center"
                    data-wolf-phrase="servicos-engenharia"
                    className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                    {CONCEPT_SERVICES.map((service, index) => {
                        const isSelected = service.id === selectedId;
                        return (
                            <button
                                key={service.id}
                                ref={(el) => { tabRefs.current[index] = el; }}
                                id={`service-tab-${service.id}`}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                aria-controls={`service-panel-${service.id}`}
                                tabIndex={isSelected ? 0 : -1}
                                onClick={() => {
                                    setSelectedId(service.id);
                                    window.dispatchEvent(new CustomEvent('concept:wolf-nudge'));
                                }}
                                onKeyDown={(e) => handleTabKeyDown(e, index)}
                                className={`group relative flex-none lg:flex-auto min-w-[210px] lg:min-w-0 text-left px-4 py-4 border transition-colors rounded-2xl flex flex-col gap-1 ${
                                    isSelected
                                        ? 'bg-night-raise border-concept-yellow text-white'
                                        : 'bg-night-card border-night-line text-night-soft hover:border-concept-sky hover:text-white'
                                }`}
                            >
                                {/* Barra lateral ativa */}
                                <span
                                    aria-hidden="true"
                                    className={`hidden lg:block absolute left-0 top-0 bottom-0 w-[3px] transition-colors ${
                                        isSelected ? 'bg-concept-yellow' : 'bg-transparent group-hover:bg-concept-electric'
                                    }`}
                                />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-montserrat text-[11px] font-bold tracking-[0.16em] uppercase text-concept-yellow">
                                        {service.code} · {service.category}
                                    </span>
                                    {service.featured && (
                                        <span className="text-[10px] font-montserrat font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-concept-blue text-white">
                                            3 em 1
                                        </span>
                                    )}
                                </div>
                                <span className="font-poppins text-base sm:text-[17px] font-bold leading-snug">
                                    {service.shortTitle}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Tabpanels */}
                <div>
                    {CONCEPT_SERVICES.map((service) => {
                        const isSelected = service.id === selectedId;
                        return (
                            <div
                                key={service.id}
                                id={`service-panel-${service.id}`}
                                role="tabpanel"
                                aria-labelledby={`service-tab-${service.id}`}
                                hidden={!isSelected}
                            >
                                <div
                                    data-wolf-anchor={`servico-panel-${service.id}`}
                                    data-wolf-kind="card"
                                    data-wolf-pose="sit-side"
                                    data-wolf-align="right"
                                    data-wolf-priority="high"
                                    data-wolf-phrase="servicos-engenharia"
                                    className={`border rounded-[28px] p-6 sm:p-8 lg:p-10 flex flex-col gap-7 ${
                                        service.featured
                                            ? 'bg-night-card border-concept-electric'
                                            : 'bg-night-card border-night-line'
                                    }`}
                                >
                                    <div className="flex flex-col gap-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="font-montserrat text-xs font-bold uppercase tracking-[0.16em] text-concept-yellow">
                                                {service.code} · {service.title}
                                            </span>
                                            <span className="text-xs font-mono text-night-muted">
                                                {String(activeIndex + 1).padStart(2, '0')} / {String(CONCEPT_SERVICES.length).padStart(2, '0')}
                                            </span>
                                        </div>
                                        <h3 className="font-poppins text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.12] text-white">
                                            {service.headline}
                                        </h3>
                                        <p className="text-base leading-relaxed text-night-muted">
                                            {service.description}
                                        </p>
                                    </div>

                                    {/* Diagnóstico Rápido: Para quem é + Dor que resolve */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="border border-night-line bg-night/70 p-4 rounded-2xl">
                                            <span className="block font-montserrat text-[11px] font-bold uppercase tracking-[0.14em] text-concept-sky mb-1.5">
                                                Para quem é
                                            </span>
                                            <p className="text-sm leading-relaxed text-night-soft">{service.forWho}</p>
                                        </div>
                                        <div className="border border-night-line bg-night/70 p-4 rounded-2xl">
                                            <span className="block font-montserrat text-[11px] font-bold uppercase tracking-[0.14em] text-concept-yellow mb-1.5">
                                                Dor que resolve
                                            </span>
                                            <p className="text-sm leading-relaxed text-night-soft">{service.problemSolved}</p>
                                        </div>
                                    </div>

                                    {/* Preview Visual Interativo */}
                                    <ServiceVisualPreview id={service.id} />

                                    {/* O que entregamos */}
                                    <div className="flex flex-col gap-3">
                                        <span className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-night-soft">
                                            O que entregamos nesta frente
                                        </span>
                                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                                            {service.deliverables.map((item) => (
                                                <li key={item} className="flex items-start gap-2.5 text-sm text-night-soft leading-relaxed">
                                                    <span className="mt-2 w-2 h-[2px] bg-concept-yellow flex-shrink-0" aria-hidden="true" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Ações de Conversão */}
                                    <div className="pt-4 border-t border-night-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                                            <WhatsAppLink
                                                buttonId={service.buttonId}
                                                thankYou
                                                message={service.whatsappMessage}
                                                className="bg-concept-yellow text-concept-ink font-poppins font-bold text-sm sm:text-[15px] px-6 min-h-[52px] rounded-full inline-flex items-center justify-center gap-2.5 hover:bg-white transition-colors"
                                            >
                                                <WhatsAppIcon className="w-5 h-5 flex-shrink-0" />
                                                <span>{service.whatsappCta}</span>
                                            </WhatsAppLink>
                                            <a
                                                href={service.secondaryHref}
                                                className="min-h-[44px] inline-flex items-center justify-center text-sm font-semibold text-concept-yellow hover:text-white underline underline-offset-4 px-2 transition-colors"
                                            >
                                                {service.secondaryLabel} →
                                            </a>
                                        </div>
                                        <span className="text-xs text-night-muted">{RESPONSE_PROMISE}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
