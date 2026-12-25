/**
 * Produtos digitais vendidos pela Kiwify.
 * Para adicionar um kit: crie o produto na Kiwify, coloque a imagem em /public/assets/kits e acrescente aqui.
 * Só entram kits que já podem ser comprados.
 */
export interface Kit {
    slug: string;
    name: string;
    promise: string;
    includes: string[];
    bonus: string;
    image: string;
    imageAlt: string;
    checkoutUrl: string;
    detailsUrl: string;
    priceCents: number;
    /** Preço de lançamento. `endsAt` é o primeiro instante em que ele deixa de valer. */
    launch?: { priceCents: number; endsAt: string; until: string };
}

export interface KitOffer {
    cents: number;
    price: string;
    fullPrice: string | null;
    until: string | null;
}

export const KITS: Kit[] = [
    {
        slug: 'kit-whatsapp',
        name: 'Kit WhatsApp que Vende',
        promise: 'Configure o WhatsApp Business e responda clientes em segundos.',
        includes: [
            'Guia de configuração: perfil, catálogo, etiquetas e mensagem de ausência',
            'Checklist para deixar o básico funcionando em 15 minutos',
            '20 respostas rápidas para cadastrar com atalho',
        ],
        bonus: 'Bônus: scripts para 4 ramos, planilha de retorno, prompt de IA e 30 dias de conteúdo.',
        image: '/assets/kits/kit-whatsapp.webp',
        imageAlt: 'Kit WhatsApp que Vende: guia no tablet, conversa no celular, plano de 15 minutos e scripts prontos',
        checkoutUrl: 'https://pay.kiwify.com.br/5Exqx4Y',
        detailsUrl: 'https://kit-whatsapp-que-vende-nine.vercel.app/',
        priceCents: 6700,
        launch: { priceCents: 1990, endsAt: '2027-01-01T00:00:00-03:00', until: '31/12' },
    },
];

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'src'];

const formatPrice = (cents: number) =>
    `R$ ${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2).replace('.', ',')}`;

export const findKit = (slug: string) => KITS.find((kit) => kit.slug === slug);

export function getKitOffer(kit: Kit, now: Date = new Date()): KitOffer {
    if (kit.launch && now.getTime() < Date.parse(kit.launch.endsAt)) {
        return {
            cents: kit.launch.priceCents,
            price: formatPrice(kit.launch.priceCents),
            fullPrice: formatPrice(kit.priceCents),
            until: kit.launch.until,
        };
    }
    return { cents: kit.priceCents, price: formatPrice(kit.priceCents), fullPrice: null, until: null };
}

/** Mantém só os parâmetros de campanha, para nenhum dado pessoal da URL seguir adiante. */
export function pickTracking(params: URLSearchParams): URLSearchParams {
    const picked = new URLSearchParams();
    for (const key of TRACKING_PARAMS) {
        const value = params.get(key);
        if (value) picked.set(key, value.slice(0, 120));
    }
    return picked;
}

export function buildCheckoutUrl(kit: Kit, params: URLSearchParams): string {
    const url = new URL(kit.checkoutUrl);
    const tracking = pickTracking(params);
    if (!tracking.has('utm_source')) tracking.set('utm_source', 'portfolio');
    tracking.forEach((value, key) => url.searchParams.set(key, value));
    return url.toString();
}
