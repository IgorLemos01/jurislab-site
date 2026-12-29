# JurisLab redesign premium Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar à landing page direção de arte editorial e um sistema de motion com propósito, sem mudar textos nem links.

**Architecture:** Mesmo site estático. styles.css é reescrito por seções (tokens, sistema, seções); index.html recebe marcação nova por seção (classes e wrappers), sem alterar copy; script.js ganha coreografia (atrasos por item) e a demonstração do hero.

**Tech Stack:** HTML, CSS (scroll-driven animations com fallback), JS vanilla, Playwright em tests/check.js.

**Spec:** docs/superpowers/specs/2026-12-29-jurislab-premium-redesign-design.md

## Global Constraints

- Copy, ordem das seções, ids e WA_URL inalterados; todas as regras de texto atuais de tests/check.js continuam valendo (sem `[—–…·]`, sem "lista de espera", etc.).
- Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`. Nunca `ease-in`, nunca `transition: all`, nunca `scale(0)`.
- Press: `transform: scale(0.97)` em `:active`, 160ms. Hover com movimento só em `@media (hover: hover) and (pointer: fine)`.
- Entradas: opacity + translateY(14px), 650ms `--ease-out`, stagger decrescente, total por grupo ≤ ~300ms de atraso.
- Reduced motion: só opacity, sem atraso, hero demo mostra estado final.
- Sem JS: nada com opacity 0; nav visível.
- Contraste AA (≥4.5 texto, ≥3 UI).

## Review Focus

- Usuário com movimento reduzido: conteúdo aparece sem deslocamento nem atraso → teste com `reducedMotion: 'reduce'` checando `.reveal` sem transform.
- Navegador sem scroll-driven animations (Safari/Firefox): trilho da linha do tempo aparece completo → regra base sem animação, animação só dentro de `@supports (animation-timeline: view())`.
- Clique em CTA durante a entrada: botões clicáveis assim que visíveis → reveal nunca usa `pointer-events: none` nem `visibility`.
- Hero demo sem JS: os 4 itens visíveis → teste no modo sem JS.
- Botão de marca sobre fundo claro e escuro com contraste ≥4.5 → teste de contraste do `.btn--primary`.

---

### Task 1: Sistema (tokens, tipografia, botões, marcador de seção, reveal coreografado)

**Files:** Modify `styles.css`, `index.html`, `script.js`, `tests/check.js`

**Interfaces — Produces:** classes `.btn--primary` (substitui `.btn--wa` em todos os CTAs exceto `.wa-float`), `.eyebrow` com `<span class="idx">01</span>` antes do texto, `--ease-out`, `--ease-in-out`; JS define `style="--d: Nms"` em cada `.reveal` conforme posição no pai.

- [ ] Teste: nenhum `.btn--wa` fora de `.wa-float`; contraste `.btn--primary` ≥4.5 em hero e seção clara; nenhuma regra com `transition` contendo `all` (via `document.styleSheets`); com `reducedMotion: 'reduce'`, `.reveal` computa `transform: none`.
- [ ] Rodar `node tests/check.js` → FAIL nos novos.
- [ ] Implementar; rodar → PASS. Commit.

### Task 2: Hero e demonstração do agente

**Files:** Modify `index.html`, `styles.css`, `script.js`, `tests/check.js`

- [ ] Teste: `.mock-status` existe e termina com texto "Aguardando sua revisão" após 2,5s; sem JS os 4 `.mock-item` têm opacity 1.
- [ ] Implementar: classe `demo-on` no `.mock` quando JS e sem reduced motion; itens entram em sequência (0, 350, 700, 1050ms); status troca de "Trabalhando" para "Aguardando sua revisão" ao fim. PASS. Commit.

### Task 3: Seções com forma própria

**Files:** Modify `index.html`, `styles.css`, `tests/check.js`

Dor (lista numerada com filetes), Solução (pilares sem caixa), Um dia (trilho `.timeline-fill` com `@supports (animation-timeline: view())`), Agentes (sticky head + lista), Diferenciais (bento, 1º duplo escuro), Volume (filetes), Como funciona (passos conectados), Fundador (moldura dupla), Para quem/FAQ (filetes, "+").

- [ ] Teste: sem overflow horizontal em 360/390/1440 (já existe); `.pain` não tem `background-color` branco; `#equipe .section-head` com `position: sticky` em 1440 e `static` em 390; `.features > :first-child` com largura maior que o segundo em 1440.
- [ ] Implementar; screenshots em 360, 390, 1440 revisadas; PASS. Commit.

### Task 4: Publicação

- [ ] `node tests/check.js` e build do preview (`node tests/build-preview.js` + sed do título) com `node tests/check.js dist/index.html` → PASS.
- [ ] Push para origin main; conferir workflow Pages com `gh run list`; atualizar artifact.
