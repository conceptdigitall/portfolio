/**
 * Lógica de terreno e comportamento vivo do lobo-guará (WolfRunner).
 * Detecta as bordas das seções visíveis na tela para o lobo caminhar,
 * pular de uma seção para outra e deitar quando o usuário para para ler.
 */

export type WolfMode = 'idle' | 'walk' | 'run' | 'jump' | 'lie';

export interface WolfLedge {
    id: string;
    /** Coordenada Y na viewport onde as patas do lobo se apoiam */
    y: number;
    minX: number;
    maxX: number;
}

const SECTION_IDS = [
    'inicio',
    'servicos',
    'sistemas',
    'projetos',
    'avaliacoes',
    'processo',
    'equipe',
    'faq',
    'contato',
];

/**
 * Encontra a melhor borda de seção visível na viewport para o lobo se apoiar.
 * Prioriza bordas reais das seções; se estiver no meio de uma seção longa,
 * cria um "chão" confortável próximo à base da tela, respeitando o ChatWidget.
 */
export function findActiveLedge(vw: number, vh: number, wolfWidth: number): WolfLedge {
    const isMobile = vw < 640;
    const padLeft = isMobile ? 12 : Math.max(24, vw * 0.04);
    // Reserva margem à direita para não colidir com o ChatWidget flutuante
    const chatReserve = isMobile ? 84 : 185;
    const minX = padLeft;
    const maxX = Math.max(minX + 40, vw - wolfWidth - padLeft);
    const safeBottomMaxX = Math.max(minX + 36, vw - wolfWidth - chatReserve);

    const floorY = vh - (isMobile ? 22 : 28);
    const bandTop = vh * (isMobile ? 0.34 : 0.3);
    const bandBottom = vh * 0.86;
    const preferredY = vh * 0.72;

    let best: { id: string; y: number; score: number } | null = null;

    for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();

        // No Hero (#inicio), a borda inferior acima da barra de métricas é o palco ideal
        const candidates: { tag: string; y: number }[] =
            id === 'inicio'
                ? [{ tag: 'inicio-bottom', y: rect.bottom - (isMobile ? 74 : 68) }]
                : [{ tag: `${id}-top`, y: rect.top + 8 }];

        for (const c of candidates) {
            if (c.y >= bandTop && c.y <= bandBottom) {
                const score = Math.abs(c.y - preferredY);
                if (!best || score < best.score) {
                    best = { id: c.tag, y: c.y, score };
                }
            }
        }
    }

    if (best) {
        const nearChat = best.y > vh - 130;
        return {
            id: best.id,
            y: Math.round(best.y),
            minX,
            maxX: nearChat ? safeBottomMaxX : maxX,
        };
    }

    // Fallback: chão estável na parte inferior sem cobrir o botão do chat
    return {
        id: 'viewport-floor',
        y: Math.round(floorY),
        minX,
        maxX: safeBottomMaxX,
    };
}

/**
 * Calcula a posição X desejada ao longo da página com base no progresso de scroll.
 * Vai de um lado ao outro suavemente entre seções e sai pela direita ao final (>= 93%).
 */
export function computeScrollTargetX(
    scrollRatio: number,
    ledge: WolfLedge,
    vw: number,
    exitStart = 0.93
): number {
    if (scrollRatio >= exitStart) {
        const t = Math.min(1, (scrollRatio - exitStart) / (1 - exitStart));
        return ledge.maxX + (vw + 90 - ledge.maxX) * t;
    }

    // Movimento sinuoso de um lado ao outro conforme o usuário percorre as seções
    const norm = scrollRatio / exitStart;
    const span = Math.max(20, ledge.maxX - ledge.minX);
    const wave = 0.5 - 0.5 * Math.cos(norm * Math.PI * 3.15);
    return ledge.minX + span * (0.1 + wave * 0.82);
}

/**
 * Escolhe um novo ponto de passeio (patrulha) na borda atual, alternando de lado.
 */
export function pickPatrolX(currentX: number, ledge: WolfLedge): number {
    const span = ledge.maxX - ledge.minX;
    if (span < 40) return ledge.minX;
    const mid = ledge.minX + span * 0.5;
    // Se está na esquerda, passeia para a direita; se está na direita, vai para a esquerda
    const goRight = currentX < mid;
    const offset = 0.22 + Math.random() * 0.58;
    const target = goRight ? mid + span * 0.5 * offset : ledge.minX + span * 0.5 * (1 - offset);
    return Math.min(ledge.maxX, Math.max(ledge.minX, target));
}
