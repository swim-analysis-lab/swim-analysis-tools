// 스타트 브레이크아웃 자동 후보(startReport): 입수 → 물속 → 머리가 다시 수면 가까이 올라오는 순간
const fs=require('fs'),path=require('path');const html=fs.readFileSync(path.join(__dirname,'../motion/index.html'),'utf8');
const core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];const c={};
new Function('c',core+';Object.assign(c,{analyze,startReport})')(c);
let fail=0;const near=(n,a,b,tol)=>{const ok=a!=null&&Math.abs(a-b)<=tol;if(!ok)fail++;console.log((ok?'ok  ':'FAIL')+' '+n+': '+(a==null?a:+a.toFixed(4))+' vs '+(+b.toFixed(4))+' (±'+tol+')')};
const ok=(n,b)=>{if(!b)fail++;console.log((b?'ok  ':'FAIL')+' '+n)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
// 머리(수모 가운데) 높이: 이탈 1.0초, 입수 1.4초(수면 0), 물속 최저 −0.8m(2.4초), 2.4~4.0초 사이 코사인으로 다시 올라와 4.0초에 −0.02m, 그 뒤 수면 위 0.05m
// 수평: 입수 2.5m, 이후 2.0 m/s로 감속 없이 이동(계산 확인용)
const Yof=t=>t<1.0?.6:t<1.4?.6-.6*((t-1)/.4)**2:t<2.4?-.8*Math.sin((t-1.4)/1.0*Math.PI/2):t<4.0?-.8+(.78)*(1-Math.cos((t-2.4)/1.6*Math.PI))/2:-.02+.07*Math.min(1,(t-4)/.2);
const Xof=t=>t<1.0?.2:t<1.4?.2+2.3*(t-1)/.4:2.5+2.0*(t-1.4);
const boTrue=(()=>{const th=-.08;for(let t=2.4;t<4.0;t+=1e-5)if(Yof(t)>=th)return t})();
for(const [fsv,noise,tol] of [[60,0,1.5],[120,.5,1.5],[240,.5,2]]){const px=120,tr={t:[],x:[],y:[],c:[]};
  for(let i=0;i<=4.6*fsv;i++){const t=i/fsv;tr.t.push(t);tr.x.push(100+Xof(t)*px+rnd()*noise);tr.y.push(400-Yof(t)*px+rnd()*noise);tr.c.push(1)}
  const r=c.analyze(tr,{pxPerM:px,slow:1,rate:fsv,win:.03}),wallX=(100-tr.x[0])/px,Yw=-(400-tr.y[0])/px;
  const R=c.startReport(r,{dir:1,wallX,Yw,man:{dep:1.0}});
  ok('fs'+fsv+' auto breakout found',R.bo&&R.bo.src==='auto');if(!R.bo)continue;
  near(' t fs'+fsv,R.bo.t,boTrue,tol/fsv+.01);near(' dist fs'+fsv,R.bo.d,Xof(boTrue),.05);near(' uw speed fs'+fsv,R.bo.uw,(Xof(boTrue)-Xof(R.ent))/(boTrue-R.ent),.08)}
// 직접 지정이 있으면 그 값
{const fsv=60,px=120,tr={t:[],x:[],y:[],c:[]};for(let i=0;i<=4.6*fsv;i++){const t=i/fsv;tr.t.push(t);tr.x.push(100+Xof(t)*px);tr.y.push(400-Yof(t)*px);tr.c.push(1)}
  const r=c.analyze(tr,{pxPerM:px,slow:1,rate:fsv,win:.03}),R=c.startReport(r,{dir:1,wallX:0,Yw:-(400-tr.y[0])/px,man:{dep:1.0,bo:{t:3.5}}});ok('manual wins',R.bo.src==='manual'&&R.bo.t===3.5);
  // 영상이 물속에서 끝나면 후보 없음
  const n=Math.round(3.0*fsv),tr2={t:tr.t.slice(0,n),x:tr.x.slice(0,n),y:tr.y.slice(0,n),c:tr.c.slice(0,n)},r2=c.analyze(tr2,{pxPerM:px,slow:1,rate:fsv,win:.03}),R2=c.startReport(r2,{dir:1,wallX:0,Yw:-(400-tr.y[0])/px,man:{dep:1.0}});ok('no surfacing -> null',R2.bo===null);
  // 추적이 불확실(일치도 < 0.5)한 동안은 후보로 받지 않음
  const tr3={t:tr.t,x:tr.x,y:tr.y,c:tr.t.map(t=>t>2.5?.3:1)},r3=c.analyze(tr3,{pxPerM:px,slow:1,rate:fsv,win:.03}),R3=c.startReport(r3,{dir:1,wallX:0,Yw:-(400-tr.y[0])/px,man:{dep:1.0}});ok('low confidence -> null',R3.bo===null);
  // 끄기
  const R4=c.startReport(r,{dir:1,wallX:0,Yw:-(400-tr.y[0])/px,man:{dep:1.0},autoBo:false});ok('autoBo false -> null',R4.bo===null)}
console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)
