// 분절 길이 검사(angleSeries segTol, 표시용): 주변 0.5초 중앙값 대비 길이가 튄 프레임을 찾아 통과 비율로 알림. 값은 빼지 않음
const fs=require('fs'),path=require('path');const html=fs.readFileSync(path.join(__dirname,'../motion/index.html'),'utf8');
const core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];const c={};
new Function('c',core+';Object.assign(c,{angleSeries,segCheck,analyze})')(c);
let fail=0;const ok=(n,b)=>{if(!b)fail++;console.log((b?'ok  ':'FAIL')+' '+n)};const near=(n,a,b,t)=>ok(n+': '+(a==null?a:+a.toFixed(3))+' vs '+b+' (±'+t+')',a!=null&&Math.abs(a-b)<=t);
// 골반(main)–무릎–발목: 허벅지 120px, 정강이 110px, 무릎 각 180°→110°→180° (2초). 1.0~1.2초에는 정강이가 화면에서 55%로 짧아지고 각도가 60°처럼 보임
const fsv=60;function make(scale){const tr={t:[],x:[],y:[],c:[],P:{knee:{x:[],y:[],c:[]},ankle:{x:[],y:[],c:[]}}};
  for(let i=0;i<=2*fsv;i++){const t=i/fsv,z=scale(t),th=Math.PI-(70*Math.PI/180)*Math.sin(Math.PI*t/2),bad=t>=1.0&&t<=1.2,kx=300+120*z,ky=300,sh=(bad?110*.55:110)*z,ang=bad?60*Math.PI/180:th;
    tr.t.push(t);tr.x.push(300);tr.y.push(300);tr.c.push(1);tr.P.knee.x.push(kx);tr.P.knee.y.push(ky);tr.P.knee.c.push(1);tr.P.ankle.x.push(kx-sh*Math.cos(ang));tr.P.ankle.y.push(ky+sh*Math.sin(ang));tr.P.ankle.c.push(1)}
  return tr}
const defs=[{n:'무릎',pts:['main','knee','ankle']}];
{const tr=make(()=>1),A0=c.angleSeries(tr,defs,1,fsv,.04,1280,720)[0],A1=c.angleSeries(tr,defs,1,fsv,.04,1280,720,.2)[0];
  ok('no tol: segShare null',A0.segShare===null&&A0.seg===null);
  ok('values are not removed (same min with and without check)',Math.abs(A0.min-A1.min)<1e-9);
  near('segShare ≈ 1 − bad share',A1.segShare,1-(fsv*.2+1)/(2*fsv+1),.06);
  ok('bad frame flagged, normal frame passes',A1.seg[Math.round(1.1*fsv)]===false&&A1.seg[Math.round(.5*fsv)]===true)}
// 카메라가 다가와 화면 길이가 2초 동안 2배로 커져도(따라가며 찍기) 정상 프레임은 통과: 주변 중앙값 사용
{const tr=make(t=>1+t/2),A=c.angleSeries(tr,defs,1,fsv,.04,4000,4000,.2)[0];near('zooming camera: still ~ bad share only',A.segShare,1-(fsv*.2+1)/(2*fsv+1),.08)}
// 길이가 일정하면 모두 통과
{const t2=make(()=>1);for(let i=0;i<t2.t.length;i++){const t=t2.t[i],th=Math.PI-(70*Math.PI/180)*Math.sin(Math.PI*t/2);t2.P.ankle.x[i]=420-110*Math.cos(th);t2.P.ankle.y[i]=300+110*Math.sin(th)}
  const A=c.angleSeries(t2,defs,1,fsv,.04,1280,720,.2)[0];near('rigid: segShare 1',A.segShare,1,1e-9);near('rigid: min 110',A.min,110,1)}
{const r=c.analyze(make(()=>1),{pxPerM:100,slow:1,rate:fsv,win:.04,angles:defs,W:1280,H:720,segTol:.2});ok('analyze passes segTol',r.angles[0].segShare!=null&&r.angles[0].segShare<.95)}
console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)
