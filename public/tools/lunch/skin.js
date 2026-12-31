// 재질. 쇠, 유약, 국물, 밥이 모두 같은 바탕을 쓰고 쇠판만 결과 비침이 더 있다
// 둘레에서 오는 부드러운 빛은 처음 한 번만 계산해 그림으로 굽고(uShade), 화면마다 다시 그리는 그림자는 없다
import { MeshLambertMaterial } from './vendor/three.js'
import { BOWL, HEAP } from './food.js'
import { PAL } from './look.js'
const TABLE = [1, 3, 5].map((i) => (parseInt(PAL.table.slice(i, i + 2), 16) / 255).toFixed(4)).join()
export const NOISE = `float h3(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y); }`
const HEAD = `varying vec4 vMat; varying vec3 vW; uniform vec3 uSun; uniform vec3 uLo; uniform vec3 uHi;
uniform vec4 uRect; uniform vec2 uTurn; uniform sampler2D uShade; uniform vec4 uStickA; uniform vec3 uStickB;
${NOISE}
vec2 trayUv(vec2 p){ vec2 q=vec2(p.x*uTurn.x-p.y*uTurn.y, -p.x*uTurn.y-p.y*uTurn.x); return (q-uRect.xy)/uRect.zw; }
vec3 room(vec3 d){ vec3 c=mix(uLo,uHi,smoothstep(-.15,.75,d.y)); vec3 q=normalize(vec3(uSun.x,uSun.y*.75,uSun.z)); float b=max(0.,dot(d,q)); c+=vec3(1.5,1.44,1.3)*smoothstep(.80,.90,b); vec3 e=normalize(vec3(-uSun.z,.55,uSun.x)); c+=vec3(.7,.78,.8)*smoothstep(.86,.93,dot(d,e)); return c; }
/* 젓가락 그림자. 해 쪽에서 본 선분까지의 거리 */
float stick(vec3 p){ if(uStickA.w<.01) return 1.; vec3 a=uStickA.xyz-p, b=uStickB-p; float up=min(a.y,b.y); a-=uSun*dot(a,uSun); b-=uSun*dot(b,uSun); vec3 e=b-a; float t=clamp(-dot(a,e)/dot(e,e),0.,1.); float w=mix(2.2,7.,t); return 1.-uStickA.w*mix(.5,.16,t)*smoothstep(w+3.,w-1.,length(a+e*t))*step(-4.,up); }`
const SHEET_HEAD = `uniform sampler2D uField; uniform sampler2D uRing; uniform sampler2D uGlow; uniform vec2 uMid; uniform float uDeep;`
/* 결이 있는 스테인리스. 창빛이 넓게 번지고, 그릇 둘레는 눌린 자국과 음식 색이 비친다 */
const BRUSH = `if(vMat.z>1.5){ vec3 q=normalize(vec3(uSun.x,uSun.y*.75,uSun.z)); float wall=1.-smoothstep(.15,.5,nW.y), al=mix(vW.x,vW.x+vW.z,wall), ac=mix(vW.z+vW.y,vW.y,wall), st=vn(vec2(al*.03,ac*3.2))-.5, fine=vn(vec2(al*.07+4.,ac*6.5))-.5;
  vec4 ring=texture2D(uRing,tuv); float near=smoothstep(7.,9.,vW.y); vec2 push=(ring.gb-.502)*2.*near; float ao=mix(1.,ring.r,near);
  vec3 n2=normalize(nW+vec3(push.x*.5,0.,push.y*.5+st*.045+fine*.05)); vec3 d=reflect(-vWd,n2); d=normalize(d+vec3(vW.x-uMid.x,0.,vW.z-uMid.y)*.0024);
  vec3 env=mix(uLo,uHi,smoothstep(.12,.98,d.y)); env+=vec3(1.0,.93,.82)*(smoothstep(.70,1.,dot(d,q))*.42+smoothstep(.95,.995,dot(d,q))*.9); vec3 e2=normalize(vec3(-uSun.z,.7,uSun.x)); env+=vec3(.36)*pow(max(dot(d,e2),0.),9.);
  env*=.97+.22*(st+fine); outgoingLight+=env*mix(vColor.rgb,vec3(.7),.25)*mix(.55,1.,occ6); outgoingLight*=ao*shade*(1.-uDeep*sunk);
  vec4 gl=texture2D(uGlow,tuv)*2.5*exp(-max(13.-vW.y,0.)*.035); float hk=clamp(gl.a,0.,1.)*mix(.8,.3,wall); outgoingLight=mix(outgoingLight, outgoingLight*.5+gl.rgb/max(gl.a,1.)*.6, hk); }
else {`

/** kind: sheet 식판과 건물, ware 그릇, food 음식, thing 나머지 */
export function skin(uni, kind, type) {
  const m = new MeshLambertMaterial({ vertexColors: true, dithering: true }), sheet = kind === 'sheet', food = kind === 'food', heap = food ? HEAP[type].map((v) => v.toFixed(2)) : null
  m.customProgramCacheKey = () => kind + (type || '')
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uni)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 mat; varying vec4 vMat; varying vec3 vW; ${food ? 'attribute vec4 anchor; attribute float fill; varying float vIn;' + BOWL : ''}`)
      .replace('#include <beginnormal_vertex>', food ? `float ff=clamp(fill,0.,1.), rr=wide(ff), hh=${heap[0]}+overAt(ff)*${heap[1]}, q2=dot(anchor.xy,anchor.xy), dome=sqrt(max(0.,1.-q2)), some=smoothstep(.0005,.003,ff);
        vec3 objectNormal=normal; if(anchor.w<0.) objectNormal=normalize(vec3(anchor.x*hh/rr*anchor.z*1.4, max(dome,.3), anchor.y*hh/rr*anchor.z*1.4));` : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', (food ? `float grow=anchor.w<0.?1.:smoothstep(anchor.w*.75,anchor.w*1.05+.002,ff)*clamp(rr/(R*.62),.52,1.); vIn=length(anchor.xy);
        vec3 transformed=vec3(anchor.x*rr, topAt(ff)+hh*dome*anchor.z-.3, anchor.y*rr)*some+position*grow*some;` : '#include <begin_vertex>') + `
        vMat=mat; vec4 w4=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          w4=instanceMatrix*w4;
        #endif
        vW=(modelMatrix*w4).xyz;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + (sheet ? SHEET_HEAD : '') + (food ? 'varying float vIn;' : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 tuv=trayUv(vW.xz); float sunk=0.; ${sheet ? `
        if(vMat.z>1.5){ vec3 fn=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz); vec2 q=fn.y<.35?vec2(vW.x+vW.z,vW.y):vW.xz+vec2(0.,vW.y); float g=vn(vec2(q.x*.03,q.y*3.2))*.5+vn(vec2(q.x*.07+9.,q.y*6.5))*.5; diffuseColor.rgb*=.95+.10*g; }
        else if(vMat.z>.2){ float s=vn(vW.xz*vec2(.9,2.6))*.5+vn(vW.xz*vec2(2.4,.8)+7.)*.5, l=step(.5,fract((vW.x*.96+vW.z*.28)/9.)); diffuseColor.rgb*=.72+.5*s+.13*l; }` : ''}
        diffuseColor.rgb*=1.-.72*vMat.y;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${sheet ? `if(vMat.z>1.5&&vMat.w>.5){ vec4 f=texture2D(uField,tuv); vec2 a=(f.rg-.502)*4.; sunk=f.b; vec3 n=normalize(vec3(uTurn.x,0.,-uTurn.y)*a.x+vec3(-uTurn.y,0.,-uTurn.x)*a.y+vec3(0.,1.,0.)); normal=normalize(mat3(viewMatrix)*n); }
        else if(vMat.z<.1&&vMat.w>.5)` : 'if(vMat.w>.5)'} { vec2 q=vW.xz*.42; float e=.35; vec2 g=vec2(vn(q+vec2(e,0))-vn(q-vec2(e,0)), vn(q+vec2(0,e))-vn(q-vec2(0,e))); normal=normalize(normal-mat3(viewMatrix)*vec3(g.x,0.,g.y)*.42); }
        vec3 nW=normalize((vec4(normal,0.)*viewMatrix).xyz);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float occ6=${sheet ? 'mix(1.,texture2D(uShade,tuv+vec2(nW.x*uTurn.x-nW.z*uTurn.y,-nW.x*uTurn.y-nW.z*uTurn.x)*2./uRect.zw).r,step(abs(tuv.x-.5),.5)*step(abs(tuv.y-.5),.5))' : food ? 'mix(1.,.62,smoothstep(.7,1.02,vIn))' : '1.'}, shade=stick(vW);
        reflectedLight.indirectDiffuse+=max(0.,.34+.83*nW.y)*occ6*BRDF_Lambert(diffuseColor.rgb);`)
      .replace('#include <opaque_fragment>', `
        vec3 Vd=normalize(vViewPosition), vWd=normalize((vec4(Vd,0.)*viewMatrix).xyz), rf=reflect(-vWd,nW); float nv=clamp(dot(nW,vWd),0.,1.);
        vec3 f0=mix(vec3(.045),vColor.rgb*.95,vMat.y), F=f0+(1.-f0)*pow(1.-nv,5.)*mix(.75,1.,vMat.y); float occ=mix(1.,.62,smoothstep(.55,.0,nW.y)*(1.-vMat.y));
        ${sheet ? BRUSH : '{'}
        outgoingLight+=room(rf)*F*vMat.x*occ; vec3 hv=normalize(uSun+vWd); outgoingLight+=vec3(1.,.96,.88)*pow(max(dot(nW,hv),0.),mix(60.,260.,vMat.x))*vMat.x*mix(.55,1.4,vMat.y); ${kind === 'thing' ? '' : 'outgoingLight*=shade;'}
        }
        #include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        ${sheet ? `/* 상은 CSS --table 과 한 색이고 그림자만 얹힌다 */ if(vMat.w<-.5){ float lit=reflectedLight.directDiffuse.g/max(1e-4,BRDF_Lambert(diffuseColor.rgb).g*directionalLights[0].color.g*uSun.y); gl_FragColor=vec4(vec3(${TABLE})*mix(vec3(.70,.74,.76),vec3(1.),clamp(lit,0.,1.)),1.); }` : ''}`) }
  return m
}
