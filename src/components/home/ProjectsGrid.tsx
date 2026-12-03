"use client";

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { projects, projectFilters } from '@/data/portfolio';
import { Project, ProjectCategory } from '@/types/project';
import { whatsappLink } from '@/lib/whatsapp';
import Wolf from './Wolf';
import AiReceptionistModal, { AI_DEMO_HASH } from './AiReceptionistModal';

const trackProjectClick = (project: Project) => {
    import('@/lib/supabase').then(({ trackEvent }) => {
        trackEvent('project_clicks', { project_id: project.id, project_title: project.name });
    });
};

const ProjectCard = ({ project, index, totalCount }: { project: Project; index: number; totalCount: number }) => {
    const c = !!project.client;
    const href = project.demo_link ?? whatsappLink(`Olá! Vi o projeto "${project.name}" no portfólio da Concept Digital e gostaria de uma apresentação.`);
    const action = project.demo_link ? 'Ver demonstração' : 'Pedir apresentação';

    const firstRowTarget = Math.min(2, Math.max(0, totalCount - 1));
    const isWolfCard = index === firstRowTarget || (index > 4 && index % 4 === 2);

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackProjectClick(project)}
            aria-label={`${project.name}: ${action} (abre em nova aba)`}
            data-wolf-anchor={isWolfCard ? `projeto-card-${project.id}` : undefined}
            data-wolf-drop={!isWolfCard ? 'true' : undefined}
            data-wolf-drop-id={!isWolfCard ? `projeto-card-${project.id}` : undefined}
            data-wolf-kind="card"
            data-wolf-pose={index === firstRowTarget ? 'sit-front' : 'sit-side'}
            data-wolf-align="right"
            data-wolf-priority={index === firstRowTarget ? 'high' : undefined}
            data-wolf-phrase="projetos-ativos"
            className={`group flex flex-col rounded-[28px] overflow-hidden border transition-colors ${c
                ? 'bg-concept-blue text-white border-concept-electric hover:bg-concept-darkblue'
                : 'bg-night-card text-night-text border-night-line hover:border-concept-yellow'
                }`}
        >
            <div className={`relative h-44 mx-2.5 mt-2.5 rounded-[20px] overflow-hidden ${c ? 'bg-[#0A1C9A]' : 'bg-night-raise'}`}>
                {project.image_url ? (
                    <Image
                        src={project.image_url}
                        alt={`Tela do projeto ${project.name}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Wolf tone="light" animated={false} className="w-32 h-24 opacity-80" />
                    </div>
                )}
            </div>
            <div className="flex flex-col gap-1.5 px-[18px] pt-4 pb-[18px] flex-1">
                <div className="flex justify-between items-center">
                    <span className={`text-xs font-semibold tracking-[0.08em] uppercase ${c ? 'text-concept-yellow' : 'text-concept-sky'}`}>
                        {project.niche}
                    </span>
                    <span className="text-[13px] font-semibold opacity-60">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <span className="font-poppins text-[19px] font-semibold leading-tight">{project.name}</span>
                <span className={`text-sm leading-normal ${c ? 'text-white/85' : 'text-night-muted'}`}>{project.summary}</span>
                <span className={`mt-auto pt-3 text-sm font-semibold underline-offset-4 group-hover:underline ${c ? 'text-white' : 'text-night-text'}`}>
                    {action}
                </span>
            </div>
        </a>
    );
};

/** Card fixo da Recepcionista de IA: abre o simulador num modal, sem sair da home. */
const AiReceptionistCard = () => (
    <a
        href={AI_DEMO_HASH}
        aria-label="Recepcionista de IA: testar o simulador ao vivo (abre nesta página)"
        data-wolf-drop="true"
        data-wolf-drop-id="projeto-ia"
        data-wolf-kind="card"
        data-wolf-pose="sit-front"
        data-wolf-align="center"
        data-wolf-phrase="projetos-ativos"
        className="group relative flex flex-col rounded-[28px] overflow-hidden border border-concept-yellow/50 hover:border-concept-yellow bg-night-raise text-night-text transition-colors"
    >
        <div className="relative h-44 mx-2.5 mt-2.5 rounded-[20px] overflow-hidden bg-[#0B1238] p-4 flex flex-col justify-end gap-2">
            <span className="absolute top-3 left-3 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-concept-yellow/15 border border-concept-yellow/30 text-concept-yellow">
                Teste ao vivo
            </span>
            <span className="self-end max-w-[80%] rounded-2xl rounded-br-md bg-[#005C4B] px-3 py-2 text-xs text-white">
                Vocês têm horário amanhã?
            </span>
            <span className="self-start max-w-[85%] rounded-2xl rounded-bl-md bg-[#1F2C34] px-3 py-2 text-xs text-white/90 transition-transform duration-500 group-hover:-translate-y-0.5">
                Temos sim! Às 10h ou às 15h30. Qual fica melhor para você?
            </span>
        </div>
        <div className="flex flex-col gap-1.5 px-[18px] pt-4 pb-[18px] flex-1">
            <span className="text-xs font-semibold tracking-[0.08em] uppercase text-concept-yellow">Inteligência artificial</span>
            <span className="font-poppins text-[19px] font-semibold leading-tight">Recepcionista de IA</span>
            <span className="text-sm leading-normal text-night-muted">Atende no WhatsApp 24h, qualifica e agenda. Teste em 5 nichos.</span>
            <span className="mt-auto pt-3 text-sm font-semibold text-concept-yellow underline-offset-4 group-hover:underline">
                Testar simulador
            </span>
        </div>
    </a>
);

const ProjectsGrid = () => {
    const [active, setActive] = useState<'all' | ProjectCategory>('all');

    const list = useMemo(
        () => (active === 'all' ? projects : projects.filter((p) => p.category === active)),
        [active]
    );

    return (
        <section id="projetos" className="scroll-mt-6 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-24 lg:pt-36 flex flex-col gap-10 lg:gap-12">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-8">
                <div className="flex flex-col gap-3.5">
                    <span className="text-sm font-semibold tracking-[0.14em] uppercase text-concept-yellow">Projetos</span>
                    <h2 className="font-poppins text-[34px] sm:text-5xl lg:text-[56px] font-bold leading-[1.08] tracking-[-0.02em] max-w-[720px]">
                        <span data-wolf-phrase-target="projetos-ativos">Ativos digitais</span> que já construímos.
                    </h2>
                </div>
                <div role="group" aria-label="Filtrar projetos" className="flex gap-2.5 overflow-x-auto -mr-4 pr-4 pb-1 lg:mr-0 lg:pr-0">
                    {projectFilters.map((f) => {
                        const on = f.id === active;
                        const count = f.id === 'all' ? projects.length : projects.filter((p) => p.category === f.id).length;
                        return (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => {
                                    setActive(f.id);
                                    window.dispatchEvent(new CustomEvent('concept:wolf-nudge'));
                                }}
                                aria-pressed={on}
                                className={`flex-shrink-0 min-h-[46px] px-[18px] rounded-full flex items-center gap-2 text-[15px] font-medium border-[1.5px] transition-colors ${on
                                    ? 'bg-night-text text-night border-night-text'
                                    : 'bg-transparent text-night-soft border-night-edge hover:border-night-text'
                                    }`}
                            >
                                {f.label}
                                <span className={`text-xs font-semibold px-[7px] py-0.5 rounded-full ${on ? 'bg-concept-yellow text-concept-ink' : 'bg-[#141A3D] text-night-muted'}`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
                {(active === 'all' || active === 'sys') && <AiReceptionistCard />}
                {list.map((p, i) => (
                    <ProjectCard key={p.id} project={p} index={i} totalCount={list.length} />
                ))}
            </div>
            <AiReceptionistModal />
        </section>
    );
};

export default ProjectsGrid;
