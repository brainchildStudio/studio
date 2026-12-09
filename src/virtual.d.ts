/* vite.config.ts 의 docsIndex 플러그인이 만드는 가상 모듈 */
declare module 'virtual:docs/list-en' {
  const list: import('./content/docs/parse.ts').DocMeta[];
  export default list;
}
declare module 'virtual:docs/list-ko' {
  const list: import('./content/docs/parse.ts').DocMeta[];
  export default list;
}
declare module 'virtual:docs/text-en' {
  const text: Record<string, string>;
  export default text;
}
declare module 'virtual:docs/text-ko' {
  const text: Record<string, string>;
  export default text;
}
