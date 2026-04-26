const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false, args: ['--window-size=1440,900'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  console.log('Portfolio open in Playwright browser. Close the window to exit.');
  // keep process alive until window is closed
  await new Promise((resolve) => browser.on('disconnected', resolve));
})();
