import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import PageShell from '@/components/PageShell';
import WhatsAppLink from '@/components/home/WhatsAppLink';
import { WHATSAPP_DISPLAY } from '@/lib/whatsapp';

export const metadata: Metadata = {
    title: 'Termos de serviço',
    description: 'Condições de uso do site, escopo dos serviços, propriedade intelectual e política de contratação da Concept Digital.',
    alternates: { canonical: '/termos' },
};

const UPDATED = '25 de dezembro de 2026';

const H = ({ children }: { children: ReactNode }) => (
    <h2 className="font-poppins text-2xl lg:text-[28px] font-bold leading-tight pt-4">{children}</h2>
);
const P = ({ children }: { children: ReactNode }) => (
    <p className="text-base leading-relaxed text-night-muted">{children}</p>
);

export default function Termos() {
    return (
        <PageShell
            crumbs={[{ name: 'Termos de serviço', href: '/termos' }]}
            eyebrow="Condições de uso"
            title="Termos de serviço"
        >
            <div className="flex flex-col gap-5 max-w-[760px]">
                <P>Última atualização: {UPDATED}.</P>
                <P>
                    Estes termos regulam o acesso e o uso do site institucional e portfólio da Concept Digital. Ao navegar por este endereço, você concorda com as regras descritas abaixo.
                </P>

                <H>1. Identificação e contato</H>
                <P>
                    Concept Digital — Baixada Santista, SP, com atendimento remoto para todo o Brasil. Contato oficial: WhatsApp {WHATSAPP_DISPLAY}. Dados cadastrais completos (CNPJ e razão social) constam na proposta comercial e no contrato de cada projeto.
                </P>

                <H>2. Escopo deste site e contratação</H>
                <P>
                    Este site tem finalidade informativa e comercial, apresentando o portfólio, demonstrações interativas e frentes de serviço da Concept Digital (landing pages, recepcionista de IA, CRM, e-commerce e sistemas sob medida). A contratação desses serviços ocorre mediante diagnóstico, proposta detalhada e contrato específico assinado entre as partes. Os kits digitais são a exceção: podem ser comprados diretamente, com pagamento e acesso processados pela Kiwify.
                </P>

                <H>3. Cancelamento e reembolso</H>
                <P>
                    Nos serviços, as condições de pagamento, cronograma, entregas, cancelamento e eventual reembolso são definidas em contrato próprio de prestação de serviços, sempre respeitando a legislação brasileira vigente, incluindo o Código de Defesa do Consumidor (Lei 8.078/1990) quando aplicável.
                </P>

                <P>
                    Nos kits digitais, você pode desistir da compra em até 7 dias e receber o valor integral de volta, conforme o art. 49 do Código de Defesa do Consumidor. O pedido é feito pela própria Kiwify ou pelo nosso WhatsApp.
                </P>

                <H>4. Propriedade intelectual</H>
                <P>
                    Textos, identidade visual, marca, ilustrações geométricas do lobo-guará, vídeos e códigos deste site pertencem à Concept Digital ou aos respectivos clientes autorizados. É proibida a reprodução comercial sem autorização prévia por escrito.
                </P>

                <H>5. Demonstrações, simuladores e links externos</H>
                <P>
                    As demonstrações e o simulador da Recepcionista de IA têm caráter ilustrativo para exibir fluxos de funcionamento. Links externos direcionam para projetos publicados de clientes ou serviços de terceiros (como WhatsApp), que possuem regras próprias.
                </P>

                <H>6. Privacidade e dados pessoais</H>
                <P>
                    O tratamento de dados pessoais e cookies segue integralmente nossa{' '}
                    <Link href="/privacidade" className="text-concept-yellow underline underline-offset-4 hover:text-white">
                        Política de privacidade
                    </Link>
                    .
                </P>

                <H>7. Foro e dúvidas</H>
                <P>
                    Para questões relacionadas a estes termos, fica eleito o foro da comarca de Santos/SP, ressalvadas as disposições legais aplicáveis ao consumidor. Em caso de dúvida, fale diretamente pelo{' '}
                    <WhatsAppLink
                        buttonId="termos_whatsapp"
                        message="Olá! Tenho uma dúvida sobre os Termos de serviço da Concept Digital."
                        className="text-concept-yellow underline underline-offset-4 hover:text-white"
                    >
                        WhatsApp
                    </WhatsAppLink>
                    .
                </P>
            </div>
        </PageShell>
    );
}
