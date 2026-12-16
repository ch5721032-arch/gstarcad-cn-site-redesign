const { chromium } = require("playwright");
const { pathToFileURL } = require("url");
const path = require("path");
const fs = require("fs");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const fileUrl = pathToFileURL(path.join(__dirname, "index.html")).href;
  const errors = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

  await page.goto(fileUrl, { waitUntil: "load" });
  await page.waitForTimeout(200);

  const widths = [1440, 1200, 1024, 768, 390];
  const results = [];

  for (const width of widths) {
    await page.setViewportSize({ width, height: width <= 768 ? 844 : 1000 });
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(100);

    const result = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const h1 = document.querySelector(".product-hero h1");
      const nav = document.querySelector(".main-nav");
      const header = document.querySelector(".site-header");
      const anchor = document.querySelector(".product-anchor");
      const heroGrid = document.querySelector(".product-hero-grid");
      const visibleTexts = [...document.querySelectorAll("h1,h2,h3,p,a,button,span,strong")]
        .filter((el) => {
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return cs.display !== "none" && cs.visibility !== "hidden" &&
            rect.width > 0 && rect.height > 0 && el.textContent.trim();
        });
      const clipped = visibleTexts
        .filter((el) => {
          const cs = getComputedStyle(el);
          const isScrollable = ["auto", "scroll"].includes(cs.overflowX) ||
            el.closest(".proto-tabs,.product-anchor-inner,.spec-table-wrap");
          return !isScrollable && el.scrollWidth > el.clientWidth + 2;
        })
        .slice(0, 12)
        .map((el) => ({
          tag: el.tagName,
          cls: el.className,
          text: el.textContent.trim().slice(0, 70),
          sw: el.scrollWidth,
          cw: el.clientWidth
        }));
      const overflowCandidates = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return cs.display !== "none" && cs.visibility !== "hidden" &&
            rect.width > 0 && rect.height > 0 &&
            (rect.right > doc.clientWidth + 0.5 || rect.left < -0.5);
        })
        .slice(0, 20)
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            tag: el.tagName,
            cls: el.className,
            id: el.id,
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width)
          };
        });

      return {
        viewport: innerWidth,
        bodyScrollWidth: body.scrollWidth,
        docScrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        horizontalOverflow: Math.max(body.scrollWidth, doc.scrollWidth) - doc.clientWidth,
        h1: h1 ? {
          text: h1.innerText.replace(/\n/g, " / "),
          width: Math.round(h1.getBoundingClientRect().width),
          height: Math.round(h1.getBoundingClientRect().height),
          font: getComputedStyle(h1).fontSize
        } : null,
        nav: nav ? {
          display: getComputedStyle(nav).display,
          width: Math.round(nav.getBoundingClientRect().width),
          right: Math.round(nav.getBoundingClientRect().right),
          opacity: getComputedStyle(nav).opacity
        } : null,
        header: header ? {
          height: Math.round(header.getBoundingClientRect().height),
          top: Math.round(header.getBoundingClientRect().top)
        } : null,
        anchor: anchor ? {
          top: Math.round(anchor.getBoundingClientRect().top),
          height: Math.round(anchor.getBoundingClientRect().height)
        } : null,
        heroGrid: heroGrid ? {
          cols: getComputedStyle(heroGrid).gridTemplateColumns,
          height: Math.round(heroGrid.getBoundingClientRect().height)
        } : null,
        clipped,
        overflowCandidates
      };
    });
    results.push(result);
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload({ waitUntil: "load" });
  const structural = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
    const missingHashTargets = [...document.querySelectorAll("a[href^='#']")]
      .map((a) => a.getAttribute("href"))
      .filter((href) => href.length > 1 && !document.querySelector(href));
    return {
      h1Count: document.querySelectorAll("h1").length,
      duplicateIds,
      missingHashTargets: [...new Set(missingHashTargets)]
    };
  });
  await page.hover(".nav-item.has-mega:first-child");
  await page.waitForTimeout(80);
  const desktopMenuOpen = await page.locator(".nav-item.has-mega:first-child")
    .evaluate((el) => el.classList.contains("open"));

  await page.locator('[data-version="2026"]').click();
  const versionActive = await page.locator('[data-version-panel="2026"]')
    .evaluate((el) => el.classList.contains("active"));

  await page.locator(".faq-item").nth(1).locator(".faq-question").click();
  const faqOpen = await page.locator(".faq-item").nth(1)
    .evaluate((el) => el.classList.contains("open"));

  await page.locator("#slotToggle").click();
  const slotsOn = await page.locator("body")
    .evaluate((el) => el.classList.contains("show-slots"));
  await page.getByRole("button", { name: "Switch to GstarCAD", exact: true }).click();
  await page.waitForTimeout(650);
  const switchAnchorPosition = await page.locator("#switch")
    .evaluate((el) => Math.round(el.getBoundingClientRect().top));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "load" });
  await page.locator("#mobileToggle").click();
  const mobileMenuOpen = await page.locator("body")
    .evaluate((el) => el.classList.contains("nav-open"));

  if (process.env.CAPTURE === "1") {
    const previewDir = path.join(__dirname, "preview");
    fs.mkdirSync(previewDir, { recursive: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.reload({ waitUntil: "load" });
    await page.screenshot({
      path: path.join(previewDir, "desktop-full.png"),
      fullPage: true
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "load" });
    await page.screenshot({
      path: path.join(previewDir, "mobile-full.png"),
      fullPage: true
    });
  }

  console.log(JSON.stringify({
    errors,
    desktopMenuOpen,
    structural,
    versionActive,
    faqOpen,
    slotsOn,
    switchAnchorPosition,
    mobileMenuOpen,
    results
  }, null, 2));

  await browser.close();
})();
