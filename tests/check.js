// Verificação da landing page JurisLab. Uso: node tests/check.js [arquivo.html]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const http = require('http');
const ROOT = path.resolve(__dirname, '..');
const FILE = path.resolve(ROOT, process.argv[2] || 'index.html');
// Servidor local: fontes próprias exigem http (o navegador bloqueia file://)
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
let URL;
const WA_URL = 'https://wa.me/5579991227741?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20quero%20conhecer%20a%20JurisLab.';
const IDS = ['topo', 'dor', 'solucao', 'um-dia', 'equipe', 'diferenciais', 'volume',
  'como-funciona', 'fundador', 'para-quem', 'faq', 'cta-final'];
const SHOTS = path.join(__dirname, 'shots');

const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };

(async () => {
  if (!fs.existsSync(FILE)) { console.error('FAIL: arquivo inexistente ' + FILE); process.exit(1); }
  await new Promise(r => server.listening ? r() : server.once('listening', r));
  URL = `http://127.0.0.1:${server.address().port}/${path.relative(ROOT, FILE)}`;
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await chromium.launch();

  for (const width of [360, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(URL, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const tag = `[${width}px]`;

    if (width === 390) {
      check((await page.title()).includes('JurisLab'), 'título sem "JurisLab"');
      const hrefs = await page.$$eval('a[href*="wa.me"]', as => as.map(a => [a.getAttribute('href'), a.target, a.rel]));
      check(hrefs.length >= 3, `poucos links WhatsApp: ${hrefs.length}`);
      hrefs.forEach(([h, t, r], i) => {
        check(h === WA_URL, `link WhatsApp #${i} errado: ${h}`);
        check(t === '_blank' && r.includes('noopener'), `link WhatsApp #${i} sem target/rel`);
      });
      for (const id of IDS) check(await page.$('#' + id), `seção #${id} ausente`);
      check((await page.$$('details')).length === 7, `FAQ deveria ter 7 itens, tem ${(await page.$$('details')).length}`);
      const foot = await page.textContent('footer').catch(() => '');
      check(/não é afiliada à Anthropic/.test(foot || ''), 'rodapé sem aviso Anthropic');
      // menu mobile
      const toggle = await page.$('.nav-toggle');
      check(toggle && await toggle.isVisible(), 'botão de menu mobile ausente/invisível');
      if (toggle && await toggle.isVisible()) {
        await toggle.click();
        check(await toggle.getAttribute('aria-expanded') === 'true', 'menu não abriu');
        await page.click('#site-nav a[href="#equipe"]');
        await page.waitForTimeout(200);
        check(await toggle.getAttribute('aria-expanded') === 'false', 'menu não fechou após clique');
        // Escape devolve o foco ao botão
        await toggle.click();
        await page.focus('#site-nav a[href="#faq"]');
        await page.keyboard.press('Escape');
        check(await page.evaluate(() => document.activeElement.classList.contains('nav-toggle')), 'Escape não devolveu foco ao botão do menu');
      }
      // Contraste (WCAG AA)
      const contrast = await page.evaluate(() => {
        const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const bgOf = el => { while (el) { const c = getComputedStyle(el).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; el = el.parentElement; } return 'rgb(255,255,255)'; };
        const out = [];
        document.querySelectorAll('.section--light .eyebrow, .section--paper .eyebrow, .tl-card .tag, .mock-foot').forEach(el => {
          const r = ratio(getComputedStyle(el).color, bgOf(el)); if (r < 4.5) out.push(`${el.className} ${r.toFixed(2)}`);
        });
        const wa = document.querySelector('.wa-float');
        const rw = ratio(getComputedStyle(wa).color, getComputedStyle(wa).backgroundColor); if (rw < 3) out.push(`wa-float ${rw.toFixed(2)}`);
        const op = getComputedStyle(document.querySelector('.mock-foot')).opacity; if (op !== '1') out.push('mock-foot com opacidade');
        return out;
      });
      check(contrast.length === 0, 'contraste insuficiente: ' + [...new Set(contrast)].join(', '));
      // Texto: o advogado continua no comando; número do fundador atribuído
      const body = await page.textContent('body');
      check(!/Você só revisa/.test(body), 'texto "Você só revisa" reduz o papel do advogado');
      check(/petições do fundador/.test(body), '"+200 petições" sem atribuição ao fundador');
      check(!/escalar/i.test(body) && !/dia ruim/.test(body), 'jargão de startup/substituição de equipe');
      // Sem marcas de texto de IA, sem lista de espera, sem contagem de agentes, com prompts validados
      check(!/[—–…·]/.test(body), 'texto com travessão, reticências ou ponto médio');
      check(!/Não é [^.]*\.\s*É /.test(body), 'construção "Não é X. É Y."');
      check(!/lista de espera|vagas/i.test(body), 'ainda fala em lista de espera ou vagas');
      check(!/\b13\b/.test(body), 'ainda cita 13 agentes');
      check(/prompts/i.test(body) && /testados/i.test(body) && /validados/i.test(body), 'falta a mensagem dos prompts testados e validados');
      // Redesign: botões na cor da marca, contraste, sem transition: all
      check(await page.$$eval('.btn--wa', e => e.length) === 0, 'ainda há botões .btn--wa (verde) fora do flutuante');
      const btnContrast = await page.evaluate(() => {
        const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        return [...document.querySelectorAll('.btn--primary')].map(b => ratio(getComputedStyle(b).color, getComputedStyle(b).backgroundColor)).filter(r => r < 4.5).map(r => r.toFixed(2));
      });
      check(await page.$$eval('.btn--primary', e => e.length) >= 6, 'faltam botões .btn--primary');
      check(btnContrast.length === 0, 'botão primário com contraste baixo: ' + btnContrast.join(', '));
      const badTransitions = await page.evaluate(() => {
        const out = [];
        const walk = rules => { for (const r of rules) { if (r.cssRules) walk(r.cssRules); if (r.style) { const t = r.style.transition || r.style.transitionProperty || ''; if (/\ball\b/.test(t) || /\bease-in\b(?!-)/.test(t)) out.push(r.selectorText); } } };
        for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) {} }
        return out;
      });
      check(badTransitions.length === 0, 'transition com all ou ease-in: ' + badTransitions.join(', '));
      check(await page.$eval('#equipe .section-head', e => getComputedStyle(e).position) !== 'sticky', '[390px] cabeçalho dos agentes não deveria ser sticky no celular');
      check(await page.$eval('.pain', e => getComputedStyle(e).backgroundColor) === 'rgba(0, 0, 0, 0)', 'dores ainda em cartões brancos');
      // Demonstração do hero termina no estado final
      await page.$eval('.mock', e => e.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(2600);
      const status = await page.$eval('.mock-status', e => e.textContent).catch(() => '');
      check(/Aguardando sua revisão/.test(status), 'hero: status final não é "Aguardando sua revisão": ' + status);
      const itemsOpacity = await page.$$eval('.mock-item', els => els.map(e => getComputedStyle(e).opacity));
      check(itemsOpacity.length === 4 && itemsOpacity.every(o => o === '1'), 'hero: itens do agente não ficaram visíveis');
      // Identidade da logo: Poppins, laranja #F15612, azul-marinho #141B2B, favicon com o símbolo JL
      const brand = await page.evaluate(async () => {
        await document.fonts.ready;
        const cs = getComputedStyle(document.body);
        const css = [...document.styleSheets].map(sh => { try { return [...sh.cssRules].map(r => r.cssText).join(' '); } catch (e) { return ''; } }).join(' ');
        const icon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
        const apple = document.querySelector('link[rel="apple-touch-icon"]');
        return {
          family: cs.fontFamily,
          loaded: document.fonts.check('700 32px Poppins') && document.fonts.check('400 16px Poppins') && document.fonts.check('500 16px Poppins'),
          googleFonts: !!document.querySelector('link[href*="fonts.googleapis"]'),
          oldFonts: /Playfair|"Inter"|Inter,/.test(css),
          heroBg: getComputedStyle(document.querySelector('.hero')).backgroundColor,
          icon: icon && icon.getAttribute('href'), apple: apple && apple.getAttribute('href'),
          italic: [...document.querySelectorAll('em')].filter(e => getComputedStyle(e).fontStyle !== 'normal').length,
          caps: [...document.querySelectorAll('.eyebrow')].filter(e => getComputedStyle(e).textTransform === 'uppercase').length,
          logoPaths: document.querySelectorAll('#i-logo path').length,
        };
      });
      check(/^"?Poppins/.test(brand.family), 'fonte do corpo não é Poppins: ' + brand.family);
      check(brand.loaded, 'Poppins (400, 500, 700) não carregou');
      check(!brand.googleFonts && !brand.oldFonts, 'ainda há Playfair/Inter ou Google Fonts');
      check(brand.heroBg === 'rgb(241, 86, 18)', 'hero não está no laranja da logo: ' + brand.heroBg);
      check(brand.icon && fs.existsSync(path.resolve(path.dirname(FILE), brand.icon)) || /^data:/.test(brand.icon || ''), 'favicon SVG ausente: ' + brand.icon);
      check(!!brand.apple, 'apple-touch-icon ausente');
      check(brand.italic === 0, 'itálico sintético (a fonte enviada não tem itálico)');
      check(brand.caps === 0, 'rótulos em caixa alta espaçada (cara de template)');
      check(brand.logoPaths === 2, 'símbolo da logo deveria ter as duas formas, J e L');
      const heroContrast = await page.evaluate(() => {
        const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const bg = getComputedStyle(document.querySelector('.hero')).backgroundColor;
        return { sub: ratio(getComputedStyle(document.querySelector('.hero-sub')).color, bg), trust: ratio(getComputedStyle(document.querySelector('.trust')).color, bg) };
      });
      check(heroContrast.sub >= 4.5 && heroContrast.trust >= 4.5, 'contraste no hero laranja: ' + JSON.stringify(heroContrast));
      const dashLine = await page.evaluate(() => getComputedStyle(document.querySelector('.eyebrow'), '::before').content);
      check(dashLine === 'none' || dashLine === 'normal', 'eyebrow ainda desenha um traço antes do texto');
    }

    if (width === 1440) {
      check(await page.$eval('#equipe .section-head', e => getComputedStyle(e).position) === 'sticky', '[1440px] cabeçalho dos agentes deveria ser sticky');
      const h1Size = await page.$eval('#topo h1', e => parseFloat(getComputedStyle(e).fontSize));
      check(h1Size >= 80, `[1440px] título do hero pequeno demais: ${h1Size}px`);
      check(await page.$eval('#um-dia .timeline li', e => getComputedStyle(e).position) === 'sticky', '[1440px] linha do tempo deveria empilhar (sticky)');
      const ig = await page.$$eval('a[href="https://www.instagram.com/juris.laboficial/"]', as => as.map(a => [a.target, a.rel, a.textContent.trim(), a.getAttribute('aria-label') || '']));
      check(ig.length >= 2, `botões do Instagram: esperados 2 (chamada final e rodapé), há ${ig.length}`);
      ig.forEach(([t, r], i) => check(t === '_blank' && r.includes('noopener'), `Instagram #${i} sem target/rel`));
      check(await page.$('.hero .badge') === null, 'o aviso de implantações no topo foi retirado a pedido e voltou');
      check(await page.$('.marquee') === null, 'a faixa de áreas foi retirada a pedido e voltou');
      check(await page.$('.footer-mark') !== null, 'assinatura grande no rodapé ausente');
      const [w1, w2] = await page.$$eval('.features > *', els => els.slice(0, 2).map(e => e.getBoundingClientRect().width));
      check(w1 > w2 * 1.5, '[1440px] primeiro diferencial deveria ocupar célula dupla');
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(overflow <= 0, `${tag} rolagem horizontal de ${overflow}px`);
    check(errors.length === 0, `${tag} erros de console: ${errors.join(' | ')}`);

    if (width !== 360) {
      await page.evaluate(() => document.querySelectorAll('.reveal').forEach(e => e.classList.add('is-visible')));
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(SHOTS, `page-${width}.png`), fullPage: true });
    }
    await page.close();
  }

  // Sem JavaScript, o conteúdo continua visível
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
  const p = await ctx.newPage();
  await p.goto(URL);
  const h1 = await p.$('#topo h1');
  check(h1 && await h1.isVisible(), 'sem JS: h1 invisível');
  const hidden = await p.$$eval('.reveal', els => els.filter(e => getComputedStyle(e).opacity === '0').length);
  check(hidden === 0, `sem JS: ${hidden} elementos .reveal invisíveis`);
  const mockHidden = await p.$$eval('.mock-item', els => els.filter(e => getComputedStyle(e).opacity !== '1').length);
  check(mockHidden === 0, `sem JS: ${mockHidden} itens do hero invisíveis`);
  const navLink = await p.$('#site-nav a[href="#faq"]');
  check(navLink && await navLink.isVisible(), 'sem JS: menu inacessível no celular');
  await ctx.close();

  // Movimento reduzido: sem deslocamento e sem espera
  const rctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const rp = await rctx.newPage();
  await rp.goto(URL); await rp.waitForTimeout(150);
  const moved = await rp.$$eval('.reveal, .mock-item', els => els.filter(e => getComputedStyle(e).transform !== 'none').length);
  check(moved === 0, `movimento reduzido: ${moved} elementos ainda deslocados`);
  const rstatus = await rp.$eval('.mock-status', e => e.textContent).catch(() => '');
  check(/Aguardando sua revisão/.test(rstatus), 'movimento reduzido: hero não mostra o estado final de imediato');
  await rctx.close();
  await browser.close();

  server.close();
  if (failures.length) { console.log('FAIL\n- ' + failures.join('\n- ')); process.exit(1); }
  console.log('PASS: todas as verificações');
})();
