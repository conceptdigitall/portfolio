import { AI_DEMO_HASH } from '@/components/home/AiReceptionistModal';

export type ServiceId = 'lp' | 'ia' | 'crm' | 'sistemas' | 'ecossistema';

export interface ServiceItem {
    id: ServiceId;
    code: string;
    shortTitle: string;
    title: string;
    category: string;
    forWho: string;
    problemSolved: string;
    headline: string;
    description: string;
    deliverables: string[];
    whatsappCta: string;
    whatsappMessage: string;
    buttonId: string;
    secondaryHref: string;
    secondaryLabel: string;
    featured?: boolean;
}

export const CONCEPT_SERVICES: ServiceItem[] = [
    {
        id: 'lp',
        code: '01',
        shortTitle: 'Landing Pages & Sites',
        title: 'Landing Pages & Sites Institucionais',
        category: 'Posicionamento & Conversão',
        forWho: 'Clínicas, advogados, empresas de serviços e marcas que querem elevar o padrão percebido.',
        problemSolved: 'Tráfego caro chegando em páginas genéricas, lentas e que não convertem no WhatsApp.',
        headline: 'Ativos digitais de alto padrão desenhados para transformar acessos em clientes.',
        description:
            'Projetamos páginas autorais em Next.js com respiro visual, narrativa direta de vendas e rastreamento completo para cada clique virar conversa qualificada.',
        deliverables: [
            'Protótipo visual aprovado antes do código, sem templates engessados',
            'Arquitetura mobile-first otimizada para velocidade e SEO técnico',
            'Integração com WhatsApp, GA4, Meta Pixel e conformidade LGPD',
            'Hospedagem moderna com SSL, domínio próprio e monitoramento',
        ],
        whatsappCta: 'Orçar Landing Page ou Site',
        whatsappMessage: 'Olá! Quero conversar sobre uma Landing Page ou Site Institucional com a Concept Digital.',
        buttonId: 'service_lp_whatsapp',
        secondaryHref: '#projetos',
        secondaryLabel: 'Ver projetos no ar',
    },
    {
        id: 'ia',
        code: '02',
        shortTitle: 'Recepcionista IA 24/7',
        title: 'Recepcionista de IA no WhatsApp',
        category: 'Atendimento & Agendamento',
        forWho: 'Negócios com volume diário no WhatsApp que perdem clientes fora do horário ou na demora de resposta.',
        problemSolved: 'Demora para responder orçamentos, perguntas repetitivas e faltas em horários agendados.',
        headline: 'Atende na hora, tira dúvidas no tom da sua marca e marca o horário na agenda.',
        description:
            'Uma recepcionista treinada com os serviços, valores e regras do seu negócio. Conversa com naturalidade, qualifica o cliente e transfere para sua equipe quando necessário.',
        deliverables: [
            'Atendimento contínuo 24h no WhatsApp com linguagem natural e sem robotização',
            'Qualificação de interesse e agendamento conectado ao calendário',
            'Confirmações e lembretes automáticos antes do compromisso',
            'Transbordo imediato para atendimento humano quando o caso pede',
        ],
        whatsappCta: 'Quero IA no meu WhatsApp',
        whatsappMessage: 'Olá! Quero entender como implantar a Recepcionista de IA no WhatsApp da minha empresa.',
        buttonId: 'service_ia_whatsapp',
        secondaryHref: AI_DEMO_HASH,
        secondaryLabel: 'Testar simulador ao vivo',
    },
    {
        id: 'crm',
        code: '03',
        shortTitle: 'CRM & Automação',
        title: 'CRM Próprio & Automação de Marketing',
        category: 'Gestão Comercial & Escala',
        forWho: 'Empresas que já investem em anúncios ou prospecção, mas perdem o controle dos orçamentos no WhatsApp.',
        problemSolved: 'Leads esquecidos sem follow-up, falta de histórico comercial e zero visibilidade do funil.',
        headline: 'Todos os contatos, etapas de venda e ações de marketing no mesmo painel.',
        description:
            'Implantamos o CRM Concept conectado ao seu WhatsApp com funil Kanban, automação de follow-ups, reativação de base e pipeline para campanhas e vídeos curtos.',
        deliverables: [
            'Funil Kanban integrado às conversas reais de WhatsApp',
            'Follow-up programado e alertas para nenhum orçamento esfriar',
            'Módulo de prospecção e rotina automatizada de conteúdo/marketing',
            'Painel de métricas de atendimento, origem de leads e agendamentos',
        ],
        whatsappCta: 'Conhecer o CRM Concept',
        whatsappMessage: 'Olá! Quero conhecer o CRM Concept e as automações de marketing para o meu negócio.',
        buttonId: 'service_crm_whatsapp',
        secondaryHref: '#sistemas',
        secondaryLabel: 'Ver o sistema por dentro',
    },
    {
        id: 'sistemas',
        code: '04',
        shortTitle: 'E-commerce & Sistemas',
        title: 'E-commerce & Sistemas Sob Medida',
        category: 'Engenharia de Software',
        forWho: 'Lojas, deliveries, operações de campo e negócios com processos próprios que planilhas já não sustentam.',
        problemSolved: 'Sistemas engessados, taxas abusivas de marketplaces ou gargalos operacionais manuais.',
        headline: 'Lojas virtuais, delivery e sistemas internos feitos sob medida para sua operação.',
        description:
            'Desenvolvemos software full-stack com checkout Pix/cartão, painel administrativo próprio, controle de estoque, caixa, pedidos em tempo real e regras sob demanda.',
        deliverables: [
            'E-commerce próprio com catálogo, checkout Pix/cartão e gestão de pedidos',
            'Sistemas operacionais: delivery, agendamento, estoque, caixa e painéis',
            'Experiências interativas e visualização de produto pensadas para venda',
            'Banco de dados isolado, autenticação segura e suporte evolutivo',
        ],
        whatsappCta: 'Desenhar sistema sob medida',
        whatsappMessage: 'Olá! Tenho um projeto de e-commerce ou sistema sob medida e quero fazer um diagnóstico.',
        buttonId: 'service_sistemas_whatsapp',
        secondaryHref: '#projetos',
        secondaryLabel: 'Explorar cases em operação',
    },
    {
        id: 'ecossistema',
        code: '05',
        shortTitle: 'Ecossistema Integrado',
        title: 'Ecossistema Integrado de Conversão',
        category: 'Pacote Principal · 3 em 1',
        forWho: 'Empresários que querem uma estrutura completa do primeiro clique até o cliente fidelizado.',
        problemSolved: 'Ferramentas soltas que não conversam entre si: site de um lado, WhatsApp de outro e vendas sem métrica.',
        headline: 'Página premium, Recepcionista de IA e CRM Concept operando como uma só engrenagem.',
        description:
            'Nosso modelo completo de engenharia de vendas: atraímos e convertemos na landing page, atendemos e agendamos com IA 24h e gerenciamos cada oportunidade no CRM com acompanhamento mensal.',
        deliverables: [
            'Landing Page ou site institucional de alto padrão',
            'Recepcionista de IA configurada para o seu nicho no WhatsApp',
            'CRM Concept implantado com funil comercial e painel de métricas',
            'Onboarding completo da equipe e plano contínuo de evolução',
        ],
        whatsappCta: 'Solicitar diagnóstico do Ecossistema',
        whatsappMessage: 'Olá! Quero um diagnóstico para implantar o Ecossistema Integrado (Site + IA + CRM) no meu negócio.',
        buttonId: 'service_ecossistema_whatsapp',
        secondaryHref: '#processo',
        secondaryLabel: 'Entender como funciona o processo',
        featured: true,
    },
];
