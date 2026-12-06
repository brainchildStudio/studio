---
title: copy-measured-values
summary: 「템플릿처럼」은 원본 값 그대로. 짐작이 아니라 소스 파일이나 computed style
order: 5
---

## 쓰는 때

화면을 템플릿, 키트, 실제 페이지와 맞추라는 요청. 「이거랑 똑같이」, 「템플릿처럼」.

## 값을 가져오는 곳

1. 키트나 템플릿의 소스 파일: 클래스 이름, 토큰, CSS 변수, 배치 규칙.
2. 주소만 있으면 실제 페이지: 헤드리스로 열어 computed style 읽기.

```js
// Playwright: 고른 선택자의 computed style 읽기
const read = (sel) => page.$eval(sel, (el) => {
  const s = getComputedStyle(el);
  return {
    color: s.color, background: s.backgroundColor, font: s.font,
    padding: s.padding, margin: s.margin, radius: s.borderRadius,
    border: s.border, shadow: s.boxShadow, height: s.height, overflow: s.overflow,
  };
});
```

## 순서

1. 모습을 정하는 요소 고르기: 페이지 바탕, 바깥 틀, 카드, 제목, 본문, 버튼, 입력창.
2. 폰 폭과 PC 폭에서 값을 읽어 작은 표로 적기.
3. 표를 구현이나 위임 프롬프트에 넣기.
4. 만든 뒤 결과에서 같은 값을 읽어 두 표 비교.

## 규칙

- 바깥 틀부터 보기. 페이지 바탕, 테두리, 스크롤 영역이 가장 자주 틀림.
- 똑같이는 글, 그림, 브랜드 이름 복사가 아님. 값만 가져오고 내용은 바꾸기.
- 「참고해서」면 실측 값은 단계와 비율의 길잡이로만.
