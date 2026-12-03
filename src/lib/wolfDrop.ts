import { isElementVisible, resolveAnchorElement, type ViewportMetrics } from './wolfAnchors';
import type { WolfResolvedAnchor } from './wolfTypes';

export interface DropSearchInput {
    originX: number;
    originY: number;
    vx: number;
    vy: number;
    currentAnchorId: string | null;
}

const UNIVERSAL_DROP_SELECTOR = [
    '[data-wolf-anchor]',
    '[data-wolf-drop="true"]',
    'main article',
    'main [role="tab"]',
    'main [role="tabpanel"] > div',
    'main details',
    'main section a[class*="rounded-"]',
    'main section div[class*="border"][class*="rounded-"]',
    'main h1',
    'main h2',
    'main h3',
    'main p',
    'footer',
].join(', ');

let dynamicIdCounter = 0;

/**
 * Descobre todas as superfícies reais da página onde o lobo pode pousar ao ser arrastado:
 * qualquer card, aba, container com borda, FAQ, título (h1-h3) ou parágrafo.
 */
export function collectUniversalDropSurfaces(): HTMLElement[] {
    if (typeof document === 'undefined') return [];
    const seen = new Set<HTMLElement>();
    const result: HTMLElement[] = [];

    document.querySelectorAll<HTMLElement>(UNIVERSAL_DROP_SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        if (el.closest('header, [role="dialog"], [aria-label*="Chat"], [aria-label*="chat"], [aria-hidden="true"]')) {
            return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width < 64 || rect.height < 16) return;
        if (rect.width > window.innerWidth * 0.98 && el.tagName !== 'FOOTER') return;

        seen.add(el);
        if (!el.dataset.wolfAnchor && !el.dataset.wolfDropId) {
            dynamicIdCounter += 1;
            el.dataset.wolfDropId = `wolf-surface-${dynamicIdCounter}`;
            if (!el.dataset.wolfKind) {
                const isTextBlock = el.tagName === 'H1' || el.tagName === 'H2' || el.tagName === 'H3' || el.tagName === 'P';
                el.dataset.wolfKind = isTextBlock ? 'step' : 'card';
            }
            if (!el.dataset.wolfPose) {
                el.dataset.wolfPose = 'sit-front';
            }
        }
        result.push(el);
    });

    return result;
}

/**
 * Encontra o melhor card, container ou texto para pouso ao arrastar/soltar ou arremessar:
 * - Ao soltar suave sobre um card/texto, prioriza o elemento mais específico sob o ponteiro
 * - Ao arremessar (esquerda/direita/cima/baixo), busca o próximo alvo na direção do gesto
 */
export function findDropTargetAnchor(
    elements: HTMLElement[],
    metrics: ViewportMetrics,
    input: DropSearchInput
): WolfResolvedAnchor | null {
    const { originX, originY, vx, vy, currentAnchorId } = input;
    const speed = Math.hypot(vx, vy);
    const isThrow = speed >= 280;

    const projX = originX + Math.max(-440, Math.min(440, vx * (isThrow ? 0.34 : 0.04)));
    const projY = originY + Math.max(-520, Math.min(520, vy * (isThrow ? 0.36 : 0.04)));

    const throwDown = vy > 280 && Math.abs(vy) >= Math.abs(vx) * 0.7;
    const throwUp = vy < -280 && Math.abs(vy) >= Math.abs(vx) * 0.7;
    const throwLeft = vx < -280 && Math.abs(vx) > Math.abs(vy) * 0.9;
    const throwRight = vx > 280 && Math.abs(vx) > Math.abs(vy) * 0.9;

    let directHit: { anchor: WolfResolvedAnchor; area: number } | null = null;
    let best: { anchor: WolfResolvedAnchor; score: number } | null = null;
    let fallback: { anchor: WolfResolvedAnchor; score: number } | null = null;

    for (const el of elements) {
        if (el.dataset.wolfKind === 'footer' && metrics.scrollRatio < 0.84) continue;
        const rect = el.getBoundingClientRect();
        if (!isElementVisible(el, rect)) continue;
        if (rect.top < -360 || rect.top > metrics.vh + 420) continue;

        const desiredRatio = rect.width > 1 ? Math.min(0.88, Math.max(0.12, (projX - rect.left) / rect.width)) : 0.5;
        const resolved = resolveAnchorElement(el, metrics, desiredRatio);
        if (!resolved) continue;

        if (
            !isThrow &&
            originX >= rect.left - 16 &&
            originX <= rect.right + 16 &&
            originY >= rect.top - 64 &&
            originY <= rect.bottom + 14
        ) {
            const area = rect.width * rect.height;
            if (!directHit || area < directHit.area) {
                directHit = { anchor: resolved, area };
            }
        }

        const dx = resolved.viewX - projX;
        const dy = resolved.viewY - projY;
        const dist = Math.hypot(dx * 0.85, dy);

        if (!fallback || dist < fallback.score) {
            fallback = { anchor: resolved, score: dist };
        }

        if (throwDown && resolved.viewY <= originY + 24) continue;
        if (throwUp && resolved.viewY >= originY - 24) continue;
        if (throwLeft && resolved.viewX >= originX - 24) continue;
        if (throwRight && resolved.viewX <= originX + 24) continue;

        let score = dist;
        if (isThrow && resolved.id === currentAnchorId) score += 260;

        if (!best || score < best.score) {
            best = { anchor: resolved, score };
        }
    }

    return (directHit ?? best ?? fallback)?.anchor ?? null;
}
