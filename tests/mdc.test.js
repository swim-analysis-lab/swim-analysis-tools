// 반복 기록으로 SEM·MDC95 계산(Weir 2005) — 스트림라인 앱 mdcAll·verdict, 동작 분석 앱 mdcOf
const fs=require('fs'),path=require('path');
const coreOf=f=>fs.readFileSync(path.join(__dirname,f),'utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const A={},B={};new Function('c',coreOf('../streamline/index.html')+';Object.assign(c,{mdcAll,semOf,repGroups,verdict,noiseOf,MDC_DF,MDEF})')(A);
new Function('c',coreOf('../motion/index.html')+';Object.assign(c,{mdcOf,semOf,repGroups})')(B);
let fail=0;const ok=(n,b)=>{if(!b)fail++;console.log((b?'ok  ':'FAIL')+' '+n)};const near=(n,a,b,t)=>ok(n+': '+(a==null?a:+a.toFixed(4))+' vs '+(+b.toFixed(4)),a!=null&&Math.abs(a-b)<=t);
// 손 계산: 묶음 [10,12,14](편차제곱 8, df 2) + [20,21](0.5, df 1) → SEM = √(8.5/3)
{const r=A.semOf([[10,12,14],[20,21]]);near('SEM pooled',r.sem,Math.sqrt(8.5/3),1e-12);near('MDC95',r.mdc,1.96*Math.SQRT2*Math.sqrt(8.5/3),1e-12);ok('df 3',r.df===3)}
ok('df<2 → null',A.semOf([[1,2]])===null);
ok('nulls ignored',A.semOf([[1,null,3,5]]).df===2);
// 묶기: 메모에 '반복', 같은 날짜·같은 모드, 2건 이상
{const it=[{date:'2026-12-01',note:'반복1',m:{shoulder:6}},{date:'2026-12-01',note:'반복2',m:{shoulder:8}},{date:'2026-12-01',note:'반복3',m:{shoulder:10}},
  {date:'2026-12-01',note:'훈련 전',m:{shoulder:30}},{date:'2026-12-01',note:'반복1',mode:'upper',m:{shoulder:40}},{date:'2026-12-02',note:'반복1',m:{shoulder:5}}];
  const G=A.repGroups(it);ok('groups: only full-mode 12-01 trio',G.length===1&&G[0].length===3);
  const M=A.mdcAll(it);near('mdcAll shoulder SEM',M.by.shoulder.sem,2,1e-12);ok('df 2 → verdict uses provisional noise',A.noiseOf('shoulder',M.by)===A.MDEF.shoulder.noise);
  // 자유도 4 이상이면 MDC95 사용: 5장
  const it5=[6,8,10,7,9].map((v,i)=>({date:'2026-12-03',note:'반복'+(i+1),m:{shoulder:v}})),M5=A.mdcAll(it5),mdc=M5.by.shoulder.mdc;near('5 reps MDC95',mdc,1.96*Math.SQRT2*Math.sqrt(2.5),1e-9);
  ok('noiseOf uses MDC95 when df≥4',A.noiseOf('shoulder',M5.by)===mdc);
  {const z=[5,5,5,5,5].map((v,i)=>({date:'2026-12-04',note:'반복'+(i+1),m:{shoulder:v}})),Mz=A.mdcAll(z);ok('zero-variance repeats → floor = half provisional noise',A.noiseOf('shoulder',Mz.by)===A.MDEF.shoulder.noise*.5)}
  ok('verdict: change < MDC95 → 0',A.verdict('shoulder',10,10+mdc*.9,M5.by)===0);ok('verdict: change > MDC95 → worse',A.verdict('shoulder',10,10+mdc*1.1,M5.by)===1);
  ok('verdict without mdc unchanged (3° noise)',A.verdict('shoulder',10,12,null)===0&&A.verdict('shoulder',10,14,null)===1)}
// 동작 분석 앱: 기록 목록 + 값 함수
{const L=[{date:'2026-12-05',note:'반복1',dk:{f:2.0}},{date:'2026-12-05',note:'반복2',dk:{f:2.2}},{date:'2026-12-05',note:'반복3',dk:{f:2.4}},{date:'2026-12-06',note:'',dk:{f:3}}];
  const q=B.mdcOf(L,r=>r.dk&&r.dk.f);near('motion SEM',q.sem,.2,1e-12);ok('motion df',q.df===2);ok('motion none',B.mdcOf(L.slice(3),r=>r.dk.f)===null)}
console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)
