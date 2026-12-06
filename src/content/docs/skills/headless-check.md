---
title: headless-check
summary: Phone-width check with Playwright. Overflow, 44px targets, contrast, screenshots.
order: 6
---

## When to use

After any UI change, before saying it is done. No visible window, no sound. Close the browser when you finish.

## Trap: phone width

Headless Chrome with `--window-size=390,...` can lay the page out at about 500px and only crop the image. Use a Playwright viewport and read `innerWidth` back.

```js
import { chromium, devices } from 'playwright';
const browser = await chromium.launch();
for (const [name, ctx] of [
  ['phone', devices['iPhone 14 Pro']],
  ['tablet', { viewport: { width: 820, height: 1180 } }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
]) {
  const page = await (await browser.newContext(ctx)).newPage();
  await page.goto(URL);
  const r = await page.evaluate(() => ({
    inner: innerWidth,
    scrollW: document.documentElement.scrollWidth,
    small: [...document.querySelectorAll('a,button,input,select,textarea,[role=button]')]
      .filter(e => { const b = e.getBoundingClientRect();
        return b.width > 0 && (b.width < 44 || b.height < 44); }).length,
  }));
  console.log(name, r);
  await page.screenshot({ path: `check-${name}.png`, fullPage: true });
}
await browser.close();
```

## Pass conditions

- `scrollW` equals `inner` at every width.
- `small` is 0, or every small target is listed with a reason.
- Text on cards is readable.
- Look at the screenshots yourself. Numbers alone do not catch a broken look.

## Report

Per width: pass or fail, the numbers and the screenshot path.
