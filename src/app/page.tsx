import HeroCinema from '@/components/home/HeroCinema';
import ServicesShowcase from '@/components/home/ServicesShowcase';
import KitsSection from '@/components/kits/KitsSection';
import ProjectsGrid from '@/components/home/ProjectsGrid';
import Systems from '@/components/home/Systems';
import WolfScrollRail from '@/components/home/WolfScrollRail';
import WolfSectionDivider from '@/components/home/WolfSectionDivider';
import WolfRunner from '@/components/home/WolfRunner';
import { Process, ContactCTA } from '@/components/home/Sections';
import { Faq, Testimonials, Team } from '@/components/home/Trust';

// O preço de lançamento dos kits muda por data: a home é refeita a cada hora.
export const revalidate = 3600;

export default function Home() {
    return (
        <>
            <WolfScrollRail />
            <WolfRunner />
            <HeroCinema />
            <WolfSectionDivider
                postureId="passada"
                chapterFrom="01 · Vigília"
                chapterTo="02 · Passada"
                caption="Agilidade em arquitetura digital, automação e atendimento contínuo."
                direction="ltr"
            />
            <ServicesShowcase />
            <KitsSection />
            <WolfSectionDivider
                postureId="mira"
                chapterFrom="02 · Passada"
                chapterTo="03 · Mira Cirúrgica"
                caption="Precisão operacional: sistemas reais rodando para negócios reais."
                direction="rtl"
            />
            <Systems />
            <ProjectsGrid />
            <Testimonials />
            <WolfSectionDivider
                postureId="assinatura"
                chapterFrom="03 · Mira Cirúrgica"
                chapterTo="04 · Assinatura"
                caption="Processo direto, transparência jurídica e parceria de longo prazo."
                direction="ltr"
            />
            <Process />
            <Team />
            <Faq />
            <ContactCTA />
        </>
    );
}
