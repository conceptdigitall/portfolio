import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import KitCard from '@/components/kits/KitCard';
import WhatsAppLink from '@/components/home/WhatsAppLink';
import { KITS, getKitOffer } from '@/data/kits';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const TITLE = 'Kits para o seu negócio';
const DESCRIPTION = 'Kits digitais da Concept Digital para configurar o WhatsApp Business e organizar o atendimento do seu negócio. Compra direta pelo celular.';

// O preço de lançamento muda por data: a página é refeita a cada hora.
export const revalidate = 3600;

export const metadata: Metadata = {
    title: 'Kit de WhatsApp Business para pequenos negócios',
    description: DESCRIPTION,
    alternates: { canonical: '/kits' },
    openGraph: {
        title: TITLE,
        description: DESCRIPTION,
        url: '/kits',
        siteName: SITE_NAME,
        locale: 'pt_BR',
        type: 'website',
        images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
    },
};

export default function KitsPage() {
    const jsonLd = KITS.map((kit) => ({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: kit.name,
        description: kit.promise,
        image: `${SITE_URL}${kit.image}`,
        brand: { '@type': 'Brand', name: SITE_NAME },
        offers: {
            '@type': 'Offer',
            price: (getKitOffer(kit).cents / 100).toFixed(2),
            priceCurrency: 'BRL',
            availability: 'https://schema.org/InStock',
            url: `${SITE_URL}/kits`,
        },
    }));

    return (
        <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-5 lg:pt-10 pb-20 lg:pb-28 flex flex-col gap-5 lg:gap-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <Breadcrumbs items={[{ name: 'Kits', href: '/kits' }]} />
            <h1 className="font-poppins text-[28px] sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-[-0.02em] text-white text-balance">
                {TITLE}
            </h1>
            <div className="flex flex-col gap-6">
                {KITS.map((kit, i) => (
                    <KitCard key={kit.slug} kit={kit} source="kits" headingLevel="h2" priority={i === 0} />
                ))}
            </div>
            <p className="text-base leading-relaxed text-night-muted">
                Ficou com dúvida antes de comprar?{' '}
                <WhatsAppLink
                    buttonId="kits_duvida_whatsapp"
                    message="Olá! Tenho uma dúvida sobre os kits da Concept Digital."
                    className="inline-block py-2.5 text-concept-yellow underline underline-offset-4 hover:text-white"
                >
                    Pergunte no WhatsApp
                </WhatsAppLink>
            </p>
        </section>
    );
}
