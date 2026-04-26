const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto('https://www.maggiedickman.com/', { waitUntil: 'networkidle' });

  // screenshot full page
  await page.screenshot({ path: 'maggie-full.png', fullPage: true });
  await page.screenshot({ path: 'maggie-viewport.png', fullPage: false });

  // global page info
  const pageInfo = await page.evaluate(() => {
    const body = document.body;
    const bs = getComputedStyle(body);
    const root = document.documentElement;
    return {
      title: document.title,
      bodyBg: bs.backgroundColor,
      bodyColor: bs.color,
      bodyFont: bs.fontFamily,
      bodySize: bs.fontSize,
      bodyLineHeight: bs.lineHeight,
      bodyFontWeight: bs.fontWeight,
      bodyLetterSpacing: bs.letterSpacing,
      rootWidth: root.clientWidth,
      rootHeight: root.clientHeight,
    };
  });

  // inspect the name/wordmark and nav
  const header = await page.evaluate(() => {
    const out = {};
    // find the big name
    const h = document.querySelector('h1, .site-title, a.site-title, [data-site-title], .Header-title, .logo, a.logo');
    if (h) {
      const s = getComputedStyle(h);
      out.wordmark = {
        tag: h.tagName,
        text: h.textContent.trim(),
        font: s.fontFamily,
        size: s.fontSize,
        weight: s.fontWeight,
        letterSpacing: s.letterSpacing,
        textTransform: s.textTransform,
        color: s.color,
      };
    }
    // candidate nav links
    const navA = Array.from(document.querySelectorAll('nav a, header a, .Header a')).slice(0, 10);
    out.nav = navA.map(a => {
      const s = getComputedStyle(a);
      return {
        text: a.textContent.trim().slice(0, 40),
        href: a.getAttribute('href'),
        font: s.fontFamily,
        size: s.fontSize,
        weight: s.fontWeight,
        letterSpacing: s.letterSpacing,
        textTransform: s.textTransform,
        color: s.color,
      };
    });
    return out;
  });

  // inspect first few headings and paragraphs
  const typographyInfo = await page.evaluate(() => {
    const sample = (sel, n=4) => Array.from(document.querySelectorAll(sel)).slice(0, n).map(el => {
      const s = getComputedStyle(el);
      return {
        tag: el.tagName,
        text: el.textContent.trim().slice(0, 80),
        font: s.fontFamily,
        size: s.fontSize,
        weight: s.fontWeight,
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        textTransform: s.textTransform,
        color: s.color,
      };
    });
    return {
      h1: sample('h1'),
      h2: sample('h2'),
      h3: sample('h3'),
      p: sample('p', 6),
      a: sample('a', 6),
    };
  });

  // collect fonts actually loaded
  const fonts = await page.evaluate(async () => {
    const list = [];
    for (const f of document.fonts) list.push({ family: f.family, weight: f.weight, style: f.style, status: f.status });
    return list;
  });

  // page structure: top-level sections + their width/paddings
  const structure = await page.evaluate(() => {
    const body = document.body;
    const results = [];
    function walk(el, depth) {
      if (depth > 3) return;
      if (el.children.length === 0) return;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.height < 40) return;
      results.push({
        tag: el.tagName,
        cls: el.className ? String(el.className).slice(0, 80) : '',
        width: Math.round(r.width),
        height: Math.round(r.height),
        padding: s.padding,
        bg: s.backgroundColor,
        depth,
      });
      for (const child of el.children) walk(child, depth + 1);
    }
    walk(body, 0);
    return results.slice(0, 50);
  });

  const report = { pageInfo, header, typographyInfo, fonts, structure };
  fs.writeFileSync('report.json', JSON.stringify(report, null, 2));
  console.log('Saved report.json, maggie-full.png, maggie-viewport.png');

  await browser.close();
})();
