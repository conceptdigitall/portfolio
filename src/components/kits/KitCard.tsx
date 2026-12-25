import Image from 'next/image';
import { Check } from 'lucide-react';
import { getKitOffer, type Kit } from '@/data/kits';
import KitLink from './KitLink';

type Props = {
    kit: Kit;
    /** Origem do clique nas métricas (home ou kits). */
    source: string;
    headingLevel?: 'h2' | 'h3';
    priority?: boolean;
};

export default function KitCard({ kit, source, headingLevel: Heading = 'h3', priority = false }: Props) {
    const offer = getKitOffer(kit);
    return (
        <article className="grid lg:grid-cols-2 overflow-hidden rounded-[28px] border border-night-line bg-night-card">
            <div className="relative aspect-[2/1] md:aspect-[5/2] lg:aspect-auto lg:min-h-full">
                <Image
                    src={kit.image}
                    alt={kit.imageAlt}
                    fill
                    priority={priority}
                    sizes="(min-width: 1440px) 640px, (min-width: 1024px) 50vw, 100vw"
                    className="object-cover lg:object-[12%_50%]"
                />
            </div>

            <div className="flex flex-col gap-4 sm:gap-5 p-5 sm:p-8 lg:p-12">
                <div className="flex flex-col gap-2">
                    <Heading className="font-poppins text-2xl sm:text-[32px] font-bold leading-tight text-white text-balance">{kit.name}</Heading>
                    <p className="text-base sm:text-lg leading-relaxed text-night-soft">{kit.promise}</p>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="flex flex-wrap items-baseline gap-x-3 tabular-nums">
                        <span className="font-poppins text-4xl sm:text-5xl font-bold text-white">{offer.price}</span>
                        {offer.fullPrice && (
                            <del className="text-base text-night-muted">
                                <span className="sr-only">Preço a partir de janeiro: </span>
                                {offer.fullPrice}
                            </del>
                        )}
                    </p>
                    <p className="text-sm text-night-muted">
                        {offer.until ? `Pagamento único. Lançamento até ${offer.until}.` : 'Pagamento único, sem mensalidade.'}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3">
                    <KitLink
                        href={`/comprar/${kit.slug}`}
                        buttonId={`${source}_comprar_${kit.slug}`}
                        aria-label={`Comprar ${kit.name}`}
                        className="flex min-h-[56px] items-center justify-center rounded-full bg-concept-yellow px-8 font-poppins text-[17px] font-bold text-concept-ink transition duration-150 hover:bg-white active:scale-[0.98] motion-reduce:transition-none"
                    >
                        Comprar agora
                    </KitLink>
                    <KitLink
                        href={kit.detailsUrl}
                        buttonId={`${source}_detalhes_${kit.slug}`}
                        aria-label={`Ver detalhes do ${kit.name}`}
                        className="flex min-h-[52px] items-center justify-center rounded-full border border-night-edge px-7 text-base font-semibold text-white transition duration-150 hover:border-concept-yellow hover:text-concept-yellow active:scale-[0.98] motion-reduce:transition-none"
                    >
                        Ver detalhes
                    </KitLink>
                </div>

                <p className="text-sm text-night-muted">Pagamento pela Kiwify. Garantia de 7 dias.</p>

                <div className="flex flex-col gap-4 border-t border-night-line pt-5">
                    <ul className="flex flex-col gap-3">
                        {kit.includes.map((item) => (
                            <li key={item} className="flex items-start gap-3 text-base leading-snug text-night-soft">
                                <Check className="mt-0.5 h-5 w-5 shrink-0 text-concept-yellow" aria-hidden="true" />
                                {item}
                            </li>
                        ))}
                    </ul>
                    <p className="text-[15px] leading-relaxed text-night-muted">{kit.bonus}</p>
                </div>
            </div>
        </article>
    );
}
