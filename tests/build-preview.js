// Gera dist/index.html: página única com CSS e JS embutidos, sem doctype/html/head/body
// (o publicador de Artifacts adiciona o esqueleto). Uso: node tests/build-preview.js
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

// Prévia em arquivo único: fonte e ícones embutidos
const b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
const cssInline = css.replace(/url\("assets\/fonts\/([^"]+)\.woff2"\)/g, (m, n) => `url("data:font/woff2;base64,${b64('assets/fonts/' + n + '.woff2')}")`);
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<meta charset="utf-8">\s*/, '')
  .replace(/<meta name="viewport"[^>]*>\s*/, '')
  .replace(/\s*<link rel="preload"[^>]*>/g, '')
  .replace('href="assets/favicon.svg"', () => `href="data:image/svg+xml;base64,${b64('assets/favicon.svg')}"`)
  .replace('href="assets/favicon-32.png"', () => `href="data:image/png;base64,${b64('assets/favicon-32.png')}"`)
  .replace('href="assets/apple-touch-icon.png"', () => `href="data:image/png;base64,${b64('assets/apple-touch-icon.png')}"`)
  .replace(/<link rel="stylesheet" href="styles.css[^"]*">/, () => `<style>\n${cssInline}\n</style>`);
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1]
  .replace(/<script src="script.js[^"]*"><\/script>/, () => `<script>\n${js}\n</script>`);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'index.html'), head.trim() + '\n' + body.trim() + '\n');
console.log('dist/index.html gerado');
