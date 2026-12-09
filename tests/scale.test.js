// 기준 길이 정보(calInfo)와 기록 간 기준 길이 섞임(calMix)
const fs=require('fs'),path=require('path');const html=fs.readFileSync(path.join(__dirname,'../motion/index.html'),'utf8');
const core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];const c={};
new Function('c',core+';Object.assign(c,{calInfo,calMix})')(c);
let fail=0;const ok=(n,b)=>{if(!b)fail++;console.log((b?'ok  ':'FAIL')+' '+n)};const near=(n,a,b,t)=>ok(n+': '+a+' vs '+b,a!=null&&Math.abs(a-b)<=t);
{const i=c.calInfo({a:[100,300],b:[500,300],cm:233},233);near('px',i.px,400,1e-9);near('pxPerM',i.pxPerM,400/2.33,1e-9);near('errPct 2px',i.errPct,.5,1e-9);ok('src sl',i.src==='sl')}
{const i=c.calInfo({a:[0,0],b:[30,40],cm:100},233);near('px diag',i.px,50,1e-9);near('errPct short',i.errPct,4,1e-9);ok('src manual',i.src==='manual')}
ok('no ref -> manual',c.calInfo({a:[0,0],b:[10,0],cm:233},null).src==='manual');
ok('missing point -> null',c.calInfo({a:[0,0],b:null,cm:233},233)===null);
ok('zero length -> null',c.calInfo({a:[5,5],b:[5,5],cm:233},233)===null);
ok('cm 0 -> null',c.calInfo({a:[0,0],b:[9,0],cm:0},233)===null);
{const m=c.calMix([{setup:{cal:{cm:233}}},{setup:{cal:{cm:230}}},{setup:{cal:{cm:233.0}}},{},{setup:{}}]);ok('mix 230,233 '+JSON.stringify(m),JSON.stringify(m)==='[230,233]')}
ok('single cm -> 1',c.calMix([{setup:{cal:{cm:233}}},{setup:{cal:{cm:233}}}]).length===1);
console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)
