/* 화면 이동을 크로스페이드로 할지. 동작 줄이기면 끈다 (지원 안 하는 브라우저는 react-router 가 그냥 넘긴다) */
export const vt = (): boolean => typeof matchMedia === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
