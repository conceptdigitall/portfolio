import type {
    WolfAnchorAlign,
    WolfAnchorKind,
    WolfResolvedAnchor,
    WolfRestPose,
} from './wolfTypes';

const ALIGN_RATIO: Record<WolfAnchorAlign, number> = {
    left: 0.22,
    center: 0.5,
    right: 0.78,
};

export interface ViewportMetrics {
    vw: number;
    vh: number;
    scrollY: number;
    scrollRatio: number;
    wolfWidth: number;
}

export function computeSafeBounds(vw: number, vh: number, wolfWidth: number, yInView: number) {
    const isMobile = vw < 640;
    const halfW = wolfWidth * 0.48;
    const edgePad = isMobile ? 10 : 22;
    const nearChatWidget = yInView > vh - (isMobile ? 128 : 155);
    const chatReserve = nearChatWidget ? (isMobile ? 96 : 215) : edgePad;

    const minX = edgePad + halfW;
    const maxX = Math.max(minX + 12, vw - chatReserve - halfW);

    const headerHeight = isMobile ? 76 : 86;
    const bodyClearance = isMobile ? 42 : 68;
    const minSafeY = headerHeight + bodyClearance;
    const maxSafeY = vh - (isMobile ? 24 : 30);

    return { minX, maxX, minSafeY, maxSafeY, isMobile };
}

function parseAlign(raw: string | undefined): WolfAnchorAlign {
    if (raw === 'left' || raw === 'right' || raw === 'center') return raw;
    return 'right';
}

function parseKind(raw: string | undefined): WolfAnchorKind {
    if (raw === 'word' || raw === 'card' || raw === 'container' || raw === 'step' || raw === 'footer') {
        return raw;
    }
    return 'card';
}

function parseRestPose(raw: string | undefined): WolfRestPose {
    if (raw === 'sit-front' || raw === 'sit-side' || raw === 'idle') return raw;
    return 'sit-front';
}

function isElementVisible(el: HTMLElement, rect: DOMRect): boolean {
    if (rect.width < 24 || rect.height < 10) return false;
    if (el.closest('[hidden]')) return false;
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0.08;
}

export function resolveAnchorElement(
    el: HTMLElement,
    metrics: ViewportMetrics,
    overrideRatioX?: number
): WolfResolvedAnchor | null {
    const id = el.dataset.wolfAnchor || el.dataset.wolfDropId;
    if (!id) return null;

    const isMobile = metrics.vw < 640;
    if (isMobile && el.dataset.wolfMobile === 'false') return null;

    const rect = el.getBoundingClientRect();
    if (!isElementVisible(el, rect)) return null;

    const kind = parseKind(el.dataset.wolfKind);
    const align = parseAlign(el.dataset.wolfAlign);
    const restPose = parseRestPose(el.dataset.wolfPose);
    const viewY = Math.round(rect.top);

    const bounds = computeSafeBounds(metrics.vw, metrics.vh, metrics.wolfWidth, viewY);
    const innerPad = kind === 'word' ? Math.min(10, rect.width * 0.15) : Math.min(44, Math.max(20, rect.width * 0.1));

    const rawMinX = Math.max(bounds.minX, rect.left + innerPad);
    const rawMaxX = Math.min(bounds.maxX, rect.right - innerPad);
    if (rawMaxX < bounds.minX - 6 || rawMinX > bounds.maxX + 6) return null;

    const minViewX = Math.min(rawMinX, rawMaxX);
    const maxViewX = Math.max(rawMinX, rawMaxX);
    const baseRatio = overrideRatioX ?? ALIGN_RATIO[align];
    const unclampedX = rect.left + rect.width * baseRatio;
    const viewX = Math.min(maxViewX, Math.max(minViewX, unclampedX));
    const ratioX = rect.width > 1 ? (viewX - rect.left) / rect.width : 0.5;

    return {
        id,
        el,
        kind,
        restPose,
        align,
        phraseId: el.dataset.wolfPhrase,
        ratioX,
        minViewX,
        maxViewX,
        viewX,
        viewY,
    };
}

/**
 * Seleciona a melhor âncora visível na tela para o momento atual do scroll,
 * aplicando histerese suave na âncora atual para evitar saltos nervosos.
 */
export function selectBestAnchor(
    elements: HTMLElement[],
    metrics: ViewportMetrics,
    currentAnchorId: string | null
): WolfResolvedAnchor | null {
    const { vw, vh, scrollY, scrollRatio, wolfWidth } = metrics;
    const baseBounds = computeSafeBounds(vw, vh, wolfWidth, vh * 0.5);

    // No final real da página, prioriza a borda superior do rodapé para a corrida de despedida
    if (scrollRatio >= 0.98) {
        const footerEl = elements.find((el) => el.dataset.wolfKind === 'footer');
        if (footerEl) {
            const resolved = resolveAnchorElement(footerEl, metrics, 0.18);
            if (resolved && resolved.viewY <= vh + 24) return resolved;
        }
    }

    // No topo inicial da página, prioriza a âncora principal do Hero
    if (scrollY < 72) {
        const heroCandidates = elements
            .filter((el) => el.dataset.wolfHero === 'true')
            .sort((a, b) => (b.dataset.wolfPriority === 'high' ? 1 : 0) - (a.dataset.wolfPriority === 'high' ? 1 : 0));
        for (const hc of heroCandidates) {
            const resolved = resolveAnchorElement(hc, metrics);
            if (resolved && resolved.viewY >= (baseBounds.isMobile ? 96 : 118) && resolved.viewY <= vh * 0.85) {
                return resolved;
            }
        }
    }

    const sweetSpotY = vh * (baseBounds.isMobile ? 0.44 : 0.42);
    let best: { anchor: WolfResolvedAnchor; score: number } | null = null;

    for (const el of elements) {
        if (el.dataset.wolfKind === 'footer' && scrollRatio < 0.98) continue;
        const resolved = resolveAnchorElement(el, metrics);
        if (!resolved) continue;

        const minY = scrollY < 90 ? baseBounds.minSafeY - 28 : baseBounds.minSafeY;
        if (resolved.viewY < minY || resolved.viewY > baseBounds.maxSafeY) continue;

        let score = Math.abs(resolved.viewY - sweetSpotY);

        // Histerese: mantém o lobo sentado confortavelmente até a próxima âncora entrar bem no quadro
        if (resolved.id === currentAnchorId && resolved.viewY >= minY + 10 && resolved.viewY <= vh * 0.78) {
            score -= 64;
        }

        // Leve preferência por palavras/palcos interativos quando estão na faixa nobre
        if (resolved.kind === 'word') score -= 18;
        if (el.dataset.wolfPriority === 'high') score -= 26;

        if (!best || score < best.score) {
            best = { anchor: resolved, score };
        }
    }

    return best ? best.anchor : null;
}

/**
 * Aplica destaque visual no card/palavra onde o lobo pousou e na frase vinculada,
 * limpando destaques anteriores sem provocar re-render React.
 */
export function applyAnchorHighlight(
    activeAnchor: WolfResolvedAnchor | null,
    impactPulse = false
): void {
    if (typeof document === 'undefined') return;

    document.querySelectorAll<HTMLElement>('[data-wolf-active="true"]').forEach((node) => {
        if (!activeAnchor || node !== activeAnchor.el) {
            delete node.dataset.wolfActive;
            delete node.dataset.wolfImpact;
        }
    });

    document.querySelectorAll<HTMLElement>('[data-wolf-phrase-on="true"]').forEach((node) => {
        if (!activeAnchor?.phraseId || node.dataset.wolfPhraseTarget !== activeAnchor.phraseId) {
            delete node.dataset.wolfPhraseOn;
        }
    });

    if (!activeAnchor) return;

    const el = activeAnchor.el;
    const rect = el.getBoundingClientRect();
    const pct = rect.width > 1 ? Math.min(94, Math.max(6, ((activeAnchor.viewX - rect.left) / rect.width) * 100)) : 50;
    el.style.setProperty('--wolf-impact-x', `${pct.toFixed(1)}%`);
    el.dataset.wolfActive = 'true';

    if (impactPulse) {
        el.dataset.wolfImpact = 'true';
        window.setTimeout(() => {
            if (el.dataset.wolfImpact === 'true') delete el.dataset.wolfImpact;
        }, 520);
    }

    if (activeAnchor.phraseId) {
        document
            .querySelectorAll<HTMLElement>(`[data-wolf-phrase-target="${activeAnchor.phraseId}"]`)
            .forEach((phraseEl) => {
                phraseEl.dataset.wolfPhraseOn = 'true';
            });
    }
}

export interface DropSearchInput {
    originX: number;
    originY: number;
    vx: number;
    vy: number;
    currentAnchorId: string | null;
}

/**
 * Encontra o melhor container/card de pouso quando o usuário arrasta ou joga o lobo
 * para a esquerda, direita, cima ou baixo. Aceita tanto âncoras de scroll quanto
 * containers marcados com [data-wolf-drop="true"].
 */
export function findDropTargetAnchor(
    elements: HTMLElement[],
    metrics: ViewportMetrics,
    input: DropSearchInput
): WolfResolvedAnchor | null {
    const { originX, originY, vx, vy, currentAnchorId } = input;
    const speed = Math.hypot(vx, vy);
    const isThrow = speed >= 260;

    // Projeta o ponto de queda considerando a direção e força do arremesso
    const projX = originX + Math.max(-440, Math.min(440, vx * (isThrow ? 0.34 : 0.1)));
    const projY = originY + Math.max(-520, Math.min(520, vy * (isThrow ? 0.36 : 0.1)));

    const throwDown = vy > 260 && Math.abs(vy) >= Math.abs(vx) * 0.7;
    const throwUp = vy < -260 && Math.abs(vy) >= Math.abs(vx) * 0.7;
    const throwLeft = vx < -260 && Math.abs(vx) > Math.abs(vy) * 0.9;
    const throwRight = vx > 260 && Math.abs(vx) > Math.abs(vy) * 0.9;

    let best: { anchor: WolfResolvedAnchor; score: number } | null = null;
    let fallback: { anchor: WolfResolvedAnchor; score: number } | null = null;

    for (const el of elements) {
        if (el.dataset.wolfKind === 'footer' && metrics.scrollRatio < 0.86) continue;
        const rect = el.getBoundingClientRect();
        if (!isElementVisible(el, rect)) continue;

        // Mantém a posição horizontal próxima de onde o usuário soltou/jogou o lobo
        const desiredRatio = rect.width > 1 ? Math.min(0.88, Math.max(0.12, (projX - rect.left) / rect.width)) : 0.5;
        const resolved = resolveAnchorElement(el, metrics, desiredRatio);
        if (!resolved) continue;

        // Permite alcançar containers um pouco acima/abaixo da tela ao arremessar
        if (resolved.viewY < -360 || resolved.viewY > metrics.vh + 420) continue;

        const dx = resolved.viewX - projX;
        const dy = resolved.viewY - projY;
        const dist = Math.hypot(dx * 0.85, dy);

        if (!fallback || dist < fallback.score) {
            fallback = { anchor: resolved, score: dist };
        }

        // Filtro direcional quando o usuário joga explicitamente para um lado/cima/baixo
        if (throwDown && resolved.viewY <= originY + 28) continue;
        if (throwUp && resolved.viewY >= originY - 28) continue;
        if (throwLeft && resolved.viewX >= originX - 24) continue;
        if (throwRight && resolved.viewX <= originX + 24) continue;

        let score = dist;
        if (isThrow && resolved.id === currentAnchorId) score += 260;

        if (!best || score < best.score) {
            best = { anchor: resolved, score };
        }
    }

    return (best ?? fallback)?.anchor ?? null;
}
