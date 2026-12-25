"use client";

import type { ReactNode } from 'react';
import { pickTracking } from '@/data/kits';
import { trackWhatsAppClick as trackCtaClick } from '@/lib/whatsapp';

type Props = { href: string; buttonId: string; className?: string; children: ReactNode; 'aria-label'?: string };

/** Link de kit: registra o clique e leva adiante as UTMs com que a pessoa chegou. */
export default function KitLink({ href, buttonId, className, children, ...rest }: Props) {
    return (
        <a
            href={href}
            className={className}
            onClick={(event) => {
                trackCtaClick(buttonId);
                const url = new URL(href, window.location.origin);
                pickTracking(new URLSearchParams(window.location.search)).forEach((value, key) => url.searchParams.set(key, value));
                event.currentTarget.href = url.toString();
            }}
            {...rest}
        >
            {children}
        </a>
    );
}
