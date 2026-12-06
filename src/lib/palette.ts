/* 검색·명령 팔레트를 여는 신호. 팔레트는 App 에 하나만 있다 */
export const PALETTE_EVENT = 'studio:palette';
export const openPalette = () => window.dispatchEvent(new Event(PALETTE_EVENT));
