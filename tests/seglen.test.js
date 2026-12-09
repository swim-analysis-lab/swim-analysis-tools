// 분절 길이 검사(angleSeries segTol): 화면 평면을 벗어난(짧아 보이는) 프레임을 각도 최소·최대에서 뺌
const fs=require('fs'),path=require('path');const html=fs.readFileSync(path.join(__dirname,'../motion/index.html'),'utf8');
const core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];const c={};
new Function('c',core+';Object.assign(c,{angleSeries,segCheck,analyze})')(c);
let fail=0;const ok=(n,b)=>{if(!b)fail++;console.log((b?'ok  ':'FAIL')+' '+n)};const near=(n,a,b,t)=>ok(n+': '+(a==null?a:+a.toFixed(3))+' vs '+b+' (±'+t+')',a!=null&&Math.abs(a-b)<=t);
// 골반(0)–무릎–발목: 허벅지 120px, 정강이 110px. 무릎 각이 180°→110°→180°로 2초 동안. 1.0~1.2초에는 정강이가 카메라 쪽으로 돌아 화면에서 55%로 짧아지고 각도가 60°처럼 보임(가짜 최소)
const fsv=60,tr={t:[],x:[],y:[],c:[],P:{knee:{x:[],y:[],c:[]},ankle:{x:[],y:[],c:[]}}};
for(let i=0;i<=2*fsv;i++){const t=i/fsv,th=Math.PI-(70*Math.PI/180)*Math.sin(Math.PI*t/2),bad=t>=1.0&&t<=1.2,kx=300+120,ky=300,sh=bad?110*.55:110,ang=bad?60*Math.PI/180:th;
  tr.t.push(t);tr.x.push(300);tr.y.push(300);tr.c.push(1);tr.P.knee.x.push(kx);tr.P.knee.y.push(ky);tr.P.knee.c.push(1);
  tr.P.ankle.x.push(kx-sh*Math.cos(ang));tr.P.ankle.y.push(ky+sh*Math.sin(ang));tr.P.ankle.c.push(1)}
const defs=[{n:'무릎',pts:['main','knee','ankle']}];
const A0=c.angleSeries(tr,defs,1,fsv,.04,1280,720)[0],A1=c.angleSeries(tr,defs,1,fsv,.04,1280,720,.15)[0];
ok('no tol: segShare null',A0.segShare===null);ok('no tol: fake min kept (<80°) '+A0.min.toFixed(1),A0.min<80);
near('tol: fake min removed → true min ~110°',A1.min,110,3);
const exp=(fsv*0.2+1)/(2*fsv+1);near('tol: segShare ≈ 1 − bad share',A1.segShare,1-exp,.06);
ok('bad frames not ok',A1.ok[Math.round(1.1*fsv)]===false&&A1.ok[Math.round(.5*fsv)]===true);
// 길이가 일정하면 모두 통과
{const t2=JSON.parse(JSON.stringify(tr));for(let i=0;i<t2.t.length;i++){const t=t2.t[i],th=Math.PI-(70*Math.PI/180)*Math.sin(Math.PI*t/2);t2.P.ankle.x[i]=420-110*Math.cos(th);t2.P.ankle.y[i]=300+110*Math.sin(th)}
  const A=c.angleSeries(t2,defs,1,fsv,.04,1280,720,.15)[0];near('rigid: segShare 1',A.segShare,1,1e-9);near('rigid: min 110',A.min,110,1)}
// analyze 경유 전달
{const r=c.analyze(tr,{pxPerM:100,slow:1,rate:fsv,win:.04,angles:defs,W:1280,H:720,segTol:.15});near('analyze passes segTol',r.angles[0].min,110,3)}
console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)
