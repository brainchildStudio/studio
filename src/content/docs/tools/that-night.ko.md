---
title: 그날 밤하늘
summary: 날짜와 장소를 넣어 그날의 밤하늘을 보고 그림으로 저장하기
order: 7
---

## 열기

[/tools/that-night/](/tools/that-night/)

## 쓰는 법

1. 날짜, 시각, 장소를 골라요. 1900년부터 2100년까지, 한국과 세계의 도시 44곳을 고를 수 있어요.
2. 시간 막대를 끌면 해가 지고 별이 돌아요.
3. 하고 싶은 말을 40자까지 적어요. 안 적어도 돼요.
4. 폰 배경 크기나 인스타 크기의 그림으로 저장하거나 링크를 복사해요.

적은 날짜와 글은 서버로 보내지 않아요. 링크에는 들어 있어서, 링크를 받은 사람은 볼 수 있어요.

## 자료

별과 별자리 선은 [d3-celestial](https://github.com/ofrohn/d3-celestial)(Olaf Frohn, BSD-3-Clause), 해와 달과 행성의 자리는 [Astronomy Engine](https://github.com/cosinekitty/astronomy)(Don Cross, MIT)으로 구해요. 네 날짜의 해, 달, 행성 자리를 NASA JPL Horizons 값과 견줬고 0.05도 안쪽으로 맞았어요.

## 한계

날씨는 넣지 않았어요. 그날 구름이 끼었거나 비가 왔을 수 있어요. 별은 아주 어두운 곳에서 맨눈으로 보이는 만큼 그려서 도시에서 본 것보다 많아요. 하늘 둘레의 동네는 상상으로 그렸고 고른 도시의 실제 모습이 아니에요.
