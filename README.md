# JurisLab: landing page

Página de apresentação da JurisLab: estrutura de agentes de IA no Claude para escritórios de advocacia (implantação, treinamento e atualização contínua). Todos os botões levam ao WhatsApp.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Conteúdo e estrutura da página |
| `styles.css` | Visual (cores, fontes, layout, celular) |
| `script.js` | Menu do celular e animações leves |
| `assets/` | Fonte Poppins (Regular, Medium, Bold, licença OFL) e ícones da aba com o símbolo JL |
| `tests/check.js` | Verificação automática (links do WhatsApp, celular, contraste, menu) |
| `docs/` | Documento de design e plano de implementação |

## Publicar

Site estático, sem build. Basta servir `index.html`, `styles.css`, `script.js` e a pasta `assets/`.

Identidade: laranja `#F15612`, azul-marinho `#141B2B` e branco, tirados da logo; fonte Poppins.
Publicado automaticamente no GitHub Pages: a cada atualização da `main`, a automação em `.github/workflows/pages.yml` copia o site para a branch `gh-pages`.
Endereço: https://igorlemos01.github.io/jurislab-site/

## Testar

```bash
node tests/check.js
```
