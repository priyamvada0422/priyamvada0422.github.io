const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'mine-viewport.png', fullPage: false });
  await page.screenshot({ path: 'mine-full.png', fullPage: true });

  // sanity-check computed styles on the hero/nav
  const checks = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const s = getComputedStyle(el);
      return {
        sel,
        text: el.textContent.trim().slice(0, 40),
        font: s.fontFamily,
        size: s.fontSize,
        weight: s.fontWeight,
        color: s.color,
        letterSpacing: s.letterSpacing,
        textTransform: s.textTransform,
      };
    };
    return [
      pick('.wordmark'),
      pick('.nav-link'),
      pick('.section-heading'),
      pick('.prose p'),
      pick('.resume .role h4'),
    ];
  });
  console.log(JSON.stringify(checks, null, 2));

  await browser.close();
})();
