---
title: headless-check
summary: Playwright로 폰 폭을 확인해요. 가로 넘침, 터치 44px, 대비, 스크린샷을 봐요
order: 6
---

## 쓰는 때

화면을 고친 뒤, 끝났다고 말하기 전에 써요. 창을 띄우지 않고 소리도 내지 않아요. 끝나면 브라우저를 닫아요.

## 함정: 폰 폭

헤드리스 크롬의 `--window-size=390,...`은 약 500px로 배치하고 그림만 자를 수 있어요. Playwright viewport를 쓰고 `innerWidth`를 다시 읽으세요.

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

## 통과 조건

- 모든 폭에서 `scrollW`와 `inner`가 같아요.
- `small`이 0이에요. 아니면 작은 대상마다 이유를 적어요.
- 카드 위 글자가 읽혀요.
- 스크린샷은 직접 봐요. 숫자만으로는 깨진 모습을 못 잡아요.

## 보고

폭마다 통과 여부, 숫자, 스크린샷 경로를 적어요.
