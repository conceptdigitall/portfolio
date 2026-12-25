# Kits prontos: desenho e plano

**Objetivo:** vender os produtos digitais da Concept pelo celular, a partir do portfólio, da bio e de anúncios. Quem compra um kit também vira contato para os serviços maiores.

**Decidido pelo João (25/12/2026):** opção A. O kit passa a ter a configuração do WhatsApp como principal; scripts, planilha, IA e calendário viram bônus. Nada é publicado antes de ele ver.

## Caminhos considerados
- **Seção na home + página `/kits` (escolhido):** a home apresenta, a página leve recebe bio e anúncio.
- **Só na home:** a página é longa e pesada para quem chega pelo celular querendo comprar.
- **Checkout próprio:** refaria o que a Kiwify já entrega (pagamento, acesso, reembolso).

## Regras
- Kiwify processa pagamento, entrega e reembolso. Garantia de 7 dias.
- Preço: R$ 19,90 até 31/12/2026 e R$ 67 a partir de 01/01/2027 (horário de Brasília). O site troca sozinho; na Kiwify a troca é manual.
- Só aparecem produtos que já podem ser comprados. A descrição fala do que é entregue hoje.
- UTMs da visita seguem até a Kiwify.

## Etapa 1: portfólio (esta branch)
- [x] `src/data/kits.ts`: catálogo, preço por data e link de checkout, com `scripts/kits.test.mjs`
- [x] `/comprar/[slug]`: redireciona para a Kiwify; slug desconhecido volta para `/kits`
- [x] `KitCard` e `KitLink`; seção na home e página `/kits`
- [x] Menu, sitemap, robots, termos, privacidade e assistente do site
- [x] Teste, lint, tipos, build e conferência em 390, 768, 1024, 1280 e 1440 px

## Etapas seguintes
2. Roteiro das 8 aulas (instalar/migrar, perfil, catálogo, saudação, ausência, etiquetas, respostas rápidas, link com QR code). João grava a tela em Android e iPhone.
3. VSL vertical de 90 s a 2 min com as gravações da etapa 2, narração Gemini `pt-br-commercial-2` e revisão quadro a quadro.
4. Um produto novo por vez: Pack Avançado, Kit Google que Traz Cliente, Kit 30 Dias de Conteúdo. João cria o produto na Kiwify; o link entra em `kits.ts`.
