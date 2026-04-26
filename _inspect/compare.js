const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 2200 } });
  const page = await ctx.newPage();

  // ---------- REFERENCE ----------
  await page.goto('https://www.maggiedickman.com/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'ref.png', fullPage: false });

  const refMetrics = await page.evaluate(() => {
    const rect = (el) => el ? el.getBoundingClientRect() : null;
    const sty = (el) => el ? getComputedStyle(el) : null;
    const r = {};

    // Header block (first header or logo row)
    const header = document.querySelector('header, .Header, #header');
    const logo = document.querySelector('h1, .logo, .site-title');
    const nav = document.querySelector('nav, .Header-nav');
    const firstImg = document.querySelector('img');
    const about = document.querySelector('h1, h2, .sqs-block-html h1, .sqs-block-html h2');

    // body / outer paddings
    const outer = document.body.firstElementChild;

    r.viewport = { w: innerWidth, h: innerHeight };
    r.body = { padding: sty(document.body).padding, bg: sty(document.body).backgroundColor };
    r.outerWrapper = outer ? {
      tag: outer.tagName, padding: sty(outer).padding, maxWidth: sty(outer).maxWidth,
      rect: rect(outer),
    } : null;
    r.header = header ? { rect: rect(header), padding: sty(header).padding } : null;
    r.logo = logo ? { rect: rect(logo), text: logo.textContent.trim().slice(0,30) } : null;
    r.firstImgRect = rect(firstImg);
    r.firstImgAspect = firstImg ? (firstImg.naturalWidth / firstImg.naturalHeight).toFixed(3) : null;

    // find all images with area > 10k
    const imgs = Array.from(document.querySelectorAll('img'))
      .map(i => ({ src: i.src, w: Math.round(i.getBoundingClientRect().width),
        h: Math.round(i.getBoundingClientRect().height), ratio: (i.naturalWidth / Math.max(1,i.naturalHeight)).toFixed(3) }))
      .filter(x => x.w * x.h > 10000);
    r.bigImages = imgs;

    // capture gap from header-bottom to first big content
    if (header) {
      const headerBottom = rect(header).bottom;
      const big = imgs[0];
      r.headerToImageGap = big ? Math.round(big.h ? (document.querySelector('img').getBoundingClientRect().top - headerBottom) : 0) : null;
    }

    return r;
  });
  fs.writeFileSync('ref-metrics.json', JSON.stringify(refMetrics, null, 2));

  // ---------- MINE ----------
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'mine.png', fullPage: false });

  const mineMetrics = await page.evaluate(() => {
    const rect = (el) => el ? el.getBoundingClientRect() : null;
    const sty = (el) => el ? getComputedStyle(el) : null;
    return {
      viewport: { w: innerWidth, h: innerHeight },
      page: { padding: sty(document.querySelector('.page')).padding },
      header: rect(document.querySelector('.site-header')),
      headerPadding: sty(document.querySelector('.site-header')).padding,
      wordmark: rect(document.querySelector('.wordmark')),
      about: rect(document.querySelector('.about')),
      photoFrame: rect(document.querySelector('.photo-frame')),
      sectionHeading: rect(document.querySelector('.section-heading')),
      headingMarginBottom: sty(document.querySelector('.section-heading')).marginBottom,
      firstP: rect(document.querySelector('.prose p')),
      aboutGrid: sty(document.querySelector('.about')).gridTemplateColumns,
    };
  });
  fs.writeFileSync('mine-metrics.json', JSON.stringify(mineMetrics, null, 2));

  console.log('REF:', JSON.stringify(refMetrics, null, 2));
  console.log('MINE:', JSON.stringify(mineMetrics, null, 2));
  await browser.close();
})();
