// 동작 분석 앱 '결과 한 줄 복사' — summaryLine (표시 숫자를 그대로 이어 붙이는지, 없는 값은 건너뛰는지)
const fs=require('fs'),path=require('path');
const core=fs.readFileSync(path.join(__dirname,'../motion/index.html'),'utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const B={};new Function('c',core+';Object.assign(c,{summaryLine})')(B);
let fail=0;const ok=(n,b)=>{if(!b)fail++;console.log((b?'ok  ':'FAIL')+' '+n)};
const L=B.summaryLine;
ok('streamline',L('streamline',null,{vA:2.1,vB:1.4,loss:33.3,k:.1234,halfD:5.64,T:1,dist:1.5},{date:'2026-12-12'})==='스트림라인 | 2026-12-12 | 속도 2.10 → 1.40 m/s | 감소 33% | k 0.123 | 절반 속도 거리 5.6m');
ok('dolphin',L('dolphin',null,{n:12,f:2.345,amp:.2,v:1.5,dpk:.64,knee:118.4},{})==='돌핀킥 | 킥 12회 | 템포 2.35회/초 | 진폭 20cm | 전진 속도 1.50m/s | 킥당 전진 0.64m | 무릎 최소 118°'.replace('1.50m/s','1.50m/s'));
ok('dolphin <2 kicks → name only',L('dolphin',null,{n:1},{})==='돌핀킥');
ok('missing values skipped',L('start',null,{entD:null,flight:.45,blk:undefined,vTo:4.2,angTo:NaN,tEnt:1.1,bo:null},{})==='스타트 | 비행 0.45초 | 이탈 속도 4.20m/s | 입수까지 1.10초');
ok('cmj cm/ms',L('cmj',null,{h:.5183,T:.64,depth:.31,vTo:2.9,rsi:.55},{})==='CMJ | 높이 51.8cm | 체공 640ms | 반동 깊이 31cm | 이륙 속도 2.90m/s | RSImod 0.55');
ok('pullup',L('pullup',null,{sum:{n:5,best:.41,loss:12.4,rom:.52}},{})==='풀업 | 반복 5회 | 최고 평균 속도 0.41m/s | 속도 저하 12% | 이동 52cm');
ok('free uses name + note',L('free',{sum:{vPeak:1.2,meanAsc:.8,rom:.6}},null,{name:'스내치',note:'메모'})==='스내치 | 최고 상승 속도 1.20m/s | 평균 상승 속도 0.80m/s | 이동 높이 60cm | 메모');
ok('null report safe',L('cmj',null,null,{})==='CMJ');
console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)
