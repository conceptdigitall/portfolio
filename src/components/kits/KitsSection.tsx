import { KITS } from '@/data/kits';
import KitCard from './KitCard';

export default function KitsSection() {
    return (
        <section id="kits" className="scroll-mt-6 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-20 pt-20 lg:pt-28 flex flex-col gap-10">
            <div className="flex flex-col gap-4 max-w-[780px]">
                <h2 className="font-poppins text-[32px] sm:text-5xl lg:text-[54px] font-bold leading-[1.06] tracking-[-0.02em] text-white text-balance">
                    Kits prontos para você mesmo aplicar
                </h2>
                <p className="text-base sm:text-[17px] leading-relaxed text-night-muted max-w-[60ch]">
                    Material passo a passo para organizar o seu negócio sem contratar um projeto.
                </p>
            </div>
            <div className="flex flex-col gap-6">
                {KITS.map((kit) => <KitCard key={kit.slug} kit={kit} source="home" />)}
            </div>
        </section>
    );
}
