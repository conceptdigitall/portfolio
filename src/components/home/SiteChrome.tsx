"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import WhatsAppLink, { WhatsAppIcon } from './WhatsAppLink';
import Wolf from './Wolf';
import { WHATSAPP_DISPLAY } from '@/lib/whatsapp';

/** Páginas internas (admin e dashboard) não recebem cabeçalho, rodapé nem botão flutuante. */
const useIsInternal = () => {
    const pathname = usePathname();
    return !!pathname && (pathname.startsWith('/admin') || pathname.startsWith('/dashboard'));
};

const Wordmark = ({ size = 'text-sm sm:text-base' }: { size?: string }) => (
    <span className="flex flex-col gap-1 sm:gap-1.5">
        <span className={`font-poppins ${size} tracking-[0.2em] sm:tracking-[0.32em] text-night-text whitespace-nowrap`}>
            <strong className="font-bold">CONCEPT</strong> <span className="font-normal">DIGITAL</span>
        </span>
        <span className="flex w-[64px] sm:w-[72px] h-[3px]" aria-hidden="true">
            <span className="flex-1 bg-concept-electric" />
            <span className="flex-1 bg-concept-yellow" />
        </span>
    </span>
);

const NAV = [
    { href: '/#servicos', label: 'Serviços' },
    { href: '/kits', label: 'Kits' },
    { href: '/#sistemas', label: 'Sistemas' },
    { href: '/#projetos', label: 'Projetos' },
    { href: '/#simulador-ia', label: 'Recepcionista IA' },
    { href: '/#processo', label: 'Processo' },
    { href: '/#faq', label: 'Dúvidas' },
    { href: '/#contato', label: 'Contato' },
];

export const SiteHeader = () => {
    const isInternal = useIsInternal();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [menuOpen]);

    if (isInternal) return null;

    return (
        <header className="sticky top-0 z-40 border-b border-night-rule bg-night/95 backdrop-blur-md overflow-x-clip">
            <div className="mx-auto max-w-[1440px] h-[calc(var(--site-header-h)-1px)] px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
                <Link href="/" aria-label="Concept Digital, página inicial" className="min-w-0">
                    <Wordmark />
                </Link>

                <nav aria-label="Principal" className="hidden xl:flex items-center gap-8">
                    {NAV.map((n) => (
                        <Link
                            key={n.href}
                            href={n.href}
                            className="text-[14px] font-medium text-night-soft hover:text-concept-yellow transition-colors whitespace-nowrap"
                        >
                            {n.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-2 flex-shrink-0">
                    <WhatsAppLink
                        buttonId="header_whatsapp"
                        aria-label="Falar com a Concept Digital no WhatsApp"
                        className="flex items-center justify-center sm:justify-start gap-2.5 min-h-[44px] min-w-[44px] sm:min-w-0 sm:pl-2 sm:pr-4 rounded-full bg-night-card border border-night-edge text-night-text text-sm font-semibold hover:border-concept-yellow transition-colors"
                    >
                        <span className="w-7 h-7 rounded-full bg-whatsapp flex items-center justify-center flex-shrink-0">
                            <WhatsAppIcon className="w-4 h-4 text-white" />
                        </span>
                        <span className="hidden sm:inline whitespace-nowrap">Fale no WhatsApp</span>
                    </WhatsAppLink>

                    <button
                        type="button"
                        onClick={() => setMenuOpen((o) => !o)}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav-drawer"
                        aria-label={menuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
                        className="xl:hidden min-h-[44px] min-w-[44px] rounded-full border border-night-edge bg-night-card text-white flex items-center justify-center hover:border-concept-yellow transition-colors"
                    >
                        {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
                    </button>
                </div>
            </div>

            {menuOpen && (
                <nav
                    id="mobile-nav-drawer"
                    aria-label="Menu mobile"
                    className="xl:hidden border-t border-night-line bg-night px-4 py-4 flex flex-col gap-1"
                >
                    {NAV.map((n) => (
                        <Link
                            key={n.href}
                            href={n.href}
                            onClick={() => setMenuOpen(false)}
                            className="min-h-[44px] px-3 rounded-xl flex items-center justify-between text-base font-medium text-night-soft hover:text-concept-yellow hover:bg-night-card transition-colors"
                        >
                            <span>{n.label}</span>
                            <span aria-hidden="true" className="text-xs text-concept-yellow">→</span>
                        </Link>
                    ))}
                </nav>
            )}
        </header>
    );
};

export const SiteFooter = () => {
    if (useIsInternal()) return null;
    return (
        <footer
            data-wolf-anchor="footer-exit"
            data-wolf-kind="footer"
            data-wolf-pose="idle"
            data-wolf-align="left"
            className="bg-night border-t border-night-rule"
        >
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-16 lg:pt-20 pb-28 lg:pb-12 flex flex-col gap-14">
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(300px,1.2fr)] gap-10 xl:gap-12">
                    <div className="col-span-2 lg:col-span-3 xl:col-span-1 flex flex-col gap-5">
                        <Wordmark size="text-lg" />
                        <p className="text-base leading-relaxed text-night-muted max-w-sm">
                            Engenharia de vendas e design para negócios premium. Ativos digitais rápidos, elegantes e feitos para converter.
                        </p>
                        <Wolf animated={false} className="w-[120px] h-[90px]" />
                    </div>

                    <nav aria-label="Navegação do rodapé" className="flex flex-col gap-3.5">
                        <span className="text-[13px] font-semibold tracking-[0.14em] uppercase text-night-soft">Navegação</span>
                        {NAV.map((n) => (
                            <Link key={n.href} href={n.href} className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">{n.label}</Link>
                        ))}
                    </nav>

                    <div className="flex flex-col gap-3.5">
                        <span className="text-[13px] font-semibold tracking-[0.14em] uppercase text-night-soft">Serviços</span>
                        <Link href="/recepcionista-ia" className="text-[15px] text-concept-sky hover:text-concept-yellow transition-colors font-medium">Recepcionista de IA (WhatsApp)</Link>
                        <Link href="/#servicos" className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">Landing pages &amp; sites</Link>
                        <Link href="/#servicos" className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">CRM &amp; automação</Link>
                        <Link href="/#servicos" className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">E-commerce &amp; sistemas</Link>
                        <Link href="/#servicos" className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">Ecossistema integrado</Link>
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex flex-col gap-3.5">
                        <span className="text-[13px] font-semibold tracking-[0.14em] uppercase text-night-soft">Contato &amp; Legal</span>
                        <WhatsAppLink buttonId="footer_whatsapp_link" className="text-[15px] text-night-soft hover:text-concept-yellow transition-colors">
                            WhatsApp {WHATSAPP_DISPLAY}
                        </WhatsAppLink>
                        <span className="text-[15px] text-night-muted">Baixada Santista, SP · Atendimento em todo o Brasil</span>
                        <Link href="/privacidade" className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">Política de privacidade</Link>
                        <Link href="/termos" className="text-[15px] text-night-muted hover:text-concept-yellow transition-colors">Termos de serviço</Link>
                    </div>

                    <div className="col-span-2 lg:col-span-3 xl:col-span-1 self-start sm:max-w-[420px] xl:max-w-none bg-concept-blue rounded-[28px] border border-concept-electric/50 p-7 flex flex-col gap-4 text-white">
                        <span className="font-poppins text-[22px] font-bold leading-tight">Tem um projeto em mente?</span>
                        <span className="text-[15px] leading-relaxed text-white/90">Resposta direta, sem enrolação.</span>
                        <WhatsAppLink
                            buttonId="footer_whatsapp_card"
                            className="bg-concept-yellow text-concept-ink font-semibold text-sm sm:text-[15px] min-h-[50px] px-5 py-2.5 rounded-full flex items-center justify-center text-center gap-2 hover:bg-white transition-colors"
                        >
                            <WhatsAppIcon className="w-5 h-5 flex-shrink-0" />
                            Chamar no WhatsApp
                        </WhatsAppLink>
                    </div>
                </div>

                <div className="border-t border-night-rule pt-7 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
                    <span className="text-sm text-night-muted">© {new Date().getFullYear()} Concept Digital. Todos os direitos reservados.</span>
                    <a href="#inicio" className="text-sm font-medium text-night-soft hover:text-concept-yellow transition-colors">Voltar ao topo ↑</a>
                </div>
            </div>
        </footer>
    );
};
