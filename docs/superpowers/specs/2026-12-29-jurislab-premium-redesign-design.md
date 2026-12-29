# JurisLab: redesign premium (direção visual e motion)

Data: 2026-12-29. Aprovado pelo usuário ("Pode fazer todas as mudanças que considera importante").

## Intenção

A página funciona, mas parece um modelo genérico de landing page. O objetivo é uma experiência premium, com direção de arte e acabamento de site de galeria (Awwwards), sem encher a página de animação. Referência de design engineering e motion: skills do repositório emilkowalski/skills (emil-design-eng, choreograph, improve-animations).

## Objetivos

- Cada seção com forma própria, quebrando a repetição "título + grade de cartões brancos".
- Hierarquia tipográfica editorial: títulos maiores e mais justos, numeração de seções, filetes dourados.
- Movimento com propósito nomeado (explicação no hero, consistência espacial na linha do tempo, feedback em botões), nunca decorativo em elementos frequentes.
- Botões principais na cor da marca, com ícone do WhatsApp. O botão flutuante continua verde.

## Não objetivos

- Não mudar textos, ordem das seções, links do WhatsApp nem a promessa comercial.
- Não trocar paleta (navy, dourado, teal) nem fontes (Playfair Display + Inter).
- Não adicionar framework, build ou biblioteca de animação.

## Antiobjetivos (fracasso mesmo que funcione)

- Animação que atrase a leitura ou o clique (choreography never blocks interaction).
- Parallax, cursor customizado, scroll sequestrado, loops infinitos chamativos.
- Perder acessibilidade: contraste AA, foco visível, funcionamento sem JS e com movimento reduzido.
- Travessões ou marcas de texto de IA (regras dos testes atuais).

## Restrições

- Site estático (index.html, styles.css, script.js) no GitHub Pages.
- Testes em tests/check.js continuam passando e ganham verificações novas.
- Sem JS: todo conteúdo visível, nada com opacity 0.
- prefers-reduced-motion: só esmaecer, sem deslocamento, sem atraso.

## Abordagens consideradas

1. **Polimento só de motion** (curvas, durações, stagger) mantendo o layout. Barato, mas não resolve o "genérico": o problema principal é a repetição de layout.
2. **Nova direção de arte com paleta e fontes atuais + sistema de motion (escolhida).** Resolve repetição e hierarquia, preserva a identidade aprovada (opção B).
3. **Rebrand completo** (nova paleta, nova fonte, WebGL/3D). Contraria a identidade já aprovada e pesa no celular.

## Design

### Sistema
- Tokens de motion: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`; durações 160ms (press), 200ms (hover), 600 a 700ms (entradas de marketing).
- Títulos com `letter-spacing: -0.02em`, h1 maior (até ~5.2rem), h2 até ~3.4rem; `text-wrap: balance`.
- Marcador de seção: "01 / A realidade" em vez da etiqueta simples; filete dourado fino.
- Textura de grão sutil (SVG inline em data URI) nas seções escuras; seções claras com papel marfim.
- Botões: `.btn--primary` dourado sobre escuro (texto navy) e navy sobre claro; ícone do WhatsApp mantido; `:active` scale(0.97); hover só com `(hover: hover) and (pointer: fine)`.

### Seções
- **Hero:** título em escala maior; brilho radial suave; o cartão do agente "trabalha" uma vez: os 4 itens entram em sequência (~1,6s total) com um indicador de status que passa a "Aguardando sua revisão". Depois fica parado.
- **Dor:** lista tipográfica numerada (01 a 06) em duas colunas com filetes, sem cartões; frase final grande em itálico.
- **Solução:** três pilares com numeral grande em contorno dourado e filete superior, sem caixas.
- **Um dia:** linha do tempo com trilho que se preenche conforme a rolagem (scroll-driven animation do CSS onde houver suporte; trilho estático completo no resto).
- **Agentes:** layout em duas colunas: cabeçalho fixo (sticky) à esquerda, lista de agentes à direita com filetes e ícones; os três principais com destaque dourado.
- **Diferenciais:** grade bento com tamanhos diferentes (o primeiro, "Prompts testados e validados", ocupa célula dupla escura).
- **Volume:** mantém duas colunas, lista com filetes no lugar de caixas.
- **Como funciona:** quatro passos em linha horizontal conectada, numerais em serifa.
- **Fundador:** cartão com monograma e moldura dupla dourada; números grandes.
- **Para quem / FAQ:** mais leves, com filetes; FAQ com ícone "+" que gira.
- **CTA final:** título grande, brilho dourado.

### Coreografia
- Uma entrada por bloco. Cabeçalho de seção: líder (título) e apoio (texto) com 80ms de diferença.
- Listas: atraso decrescente (0, 70, 130, 180, 220ms...), limite ~300ms no total.
- Entradas: opacity + translateY(14px) com `--ease-out`, 650ms. Decoração: só opacity.
- Movimento reduzido: só opacity, sem atraso.

## Deixado ao implementador
- Valores exatos de espaçamento e quebras responsivas.
- Ajustes finos após verificação por screenshot em 360, 390 e 1440px.
