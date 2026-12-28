/* CI – Creators & Innovators | Wcalc.js — منطق حاسبة تركيبة مسحوق الغسيل */
(function () {
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let id=0,LAST={},EV=null;
const ROLES=[['ot','أخرى / قاعدة'],['sa','سطحي أنيوني'],['sn','سطحي غير أيوني'],['bd','بنّاء'],['al','قلوي (صودا)'],['bl','مبيّض'],['en','إنزيم'],['ar','مضاد ترسب'],['fl','حشوة']];
const ROLE={'SDBS (LAS)':'sa','AEO9 (كحول إيثوكسيلات)':'sn','كربونات الصوديوم (صودا آش)':'al','زيوليت A':'bd','أوكسالات الصوديوم':'bd','STPP':'bd','بيركربونات الصوديوم':'bl','CMC':'ar','إنزيم بروتييز':'en','كبريتات الصوديوم (حشوة)':'fl'};
const M=(name,url,on,lo,hi,act,cap)=>({id:++id,name,url,on,lo,hi,price:'',act,cap,cur:'',role:ROLE[name]||'ot',an:ROLE[name]=='sn'?0:act,no:ROLE[name]=='sn'?act:0});
const W='https://en.wikipedia.org/wiki/';
const defMats=()=>[
M('قاعدة SEMI','',1,35,45,0,0),
M('SDBS (LAS)',W+'Sodium_dodecylbenzenesulfonate',1,0,20,95,0),
M('AEO9 (كحول إيثوكسيلات)','',1,0,6,99,0),
M('كربونات الصوديوم (صودا آش)',W+'Sodium_carbonate',1,5,30,0,944),
M('زيوليت A',W+'Zeolite_A',1,0,30,0,370),
M('أوكسالات الصوديوم',W+'Sodium_oxalate',0,0,20,0,730),
M('STPP',W+'Sodium_tripolyphosphate',0,0,25,0,553),
M('بيركربونات الصوديوم',W+'Sodium_percarbonate',1,0,13,0,0),
M('سيليكات الصوديوم',W+'Sodium_silicate',1,3,15,0,0),
M('CMC',W+'Carboxymethyl_cellulose',1,0.5,2,0,0),
M('إنزيم بروتييز',W+'Protease',1,0.1,1.5,0,0),
M('كبريتات الصوديوم (حشوة)',W+'Sodium_sulfate',1,0,40,0,0)];
let S={batch:1000,req:{act:10,cap:100,an:'',no:''},mats:defMats()};
try{const o=JSON.parse(localStorage.getItem('lp1')||'null');if(o&&Array.isArray(o.mats)&&o.req){S=o;id=Math.max(0,...S.mats.map(x=>x.id))}}catch(e){}
S.wash=S.wash||{dose:30,vol:15,hard:250,cov:1};
S.mats.forEach(m=>{if(!m.role)m.role=ROLE[m.name]||'ot'});
S.ow=S.ow||[3,2,1,1,1,1,0];
S.ov=S.ov||[3,2,2,1,2,1,1,1.5];S.req.tc=S.req.tc??'';S.req.an=S.req.an??'';S.req.no=S.req.no??'';
S.mats.forEach(m=>{if(m.an===undefined){const ro=m.role||'ot';m.an=ro=='sn'?0:m.act;m.no=ro=='sn'?m.act:0}});
const save=()=>{try{localStorage.setItem('lp1',JSON.stringify(S))}catch(e){}};
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const r=v=>Math.round(v*100)/100;
const ACT=m=>num(m.an)+num(m.no)+num(m.am)+num(m.sp);
const href=m=>/^https?:\/\//i.test(m.url||'')?m.url:'https://ar.wikipedia.org/w/index.php?search='+encodeURIComponent(m.name||'');

/*SIMPLEX*/
function simplex(c,rows){
 const n=c.length,m=rows.length,BM=1e6;let nS=0,nA=0;
 rows=rows.map(q=>q.b<0?{a:q.a.map(v=>-v),b:-q.b,op:q.op=='<='?'>=':q.op=='>='?'<=':'='}:{a:q.a.slice(),b:q.b,op:q.op});
 rows.forEach(q=>{if(q.op!='=')nS++;if(q.op!='<=')nA++});
 const N=n+nS+nA,T=[],basis=[],cost=c.concat(Array(nS).fill(0),Array(nA).fill(BM));let si=n,ai=n+nS;
 rows.forEach(q=>{const w=Array(N+1).fill(0);q.a.forEach((v,j)=>w[j]=v);w[N]=q.b;
  if(q.op=='<='){w[si]=1;basis.push(si++)}
  else if(q.op=='>='){w[si++]=-1;w[ai]=1;basis.push(ai++)}
  else{w[ai]=1;basis.push(ai++)}
  T.push(w)});
 for(let it=0;it<20000;it++){
  let e=-1;
  for(let j=0;j<N;j++){let z=cost[j];for(let i=0;i<m;i++)z-=cost[basis[i]]*T[i][j];if(z<-1e-7){e=j;break}}
  if(e<0)break;
  let l=-1,best=Infinity;
  for(let i=0;i<m;i++)if(T[i][e]>1e-9){const q=T[i][N]/T[i][e];if(l<0||q<best-1e-12||(Math.abs(q-best)<=1e-12&&basis[i]<basis[l])){best=q;l=i}}
  if(l<0)return null;
  const pv=T[l][e];T[l]=T[l].map(v=>v/pv);
  for(let i=0;i<m;i++)if(i!==l){const f=T[i][e];if(Math.abs(f)>1e-12)T[i]=T[i].map((v,j)=>v-f*T[l][j])}
  basis[l]=e}
 const x=Array(N).fill(0);basis.forEach((b,i)=>x[b]=T[i][N]);
 for(let j=n+nS;j<N;j++)if(x[j]>1e-6)return null;
 return x.slice(0,n)}
/*END*/

const fld=(k,l,m)=>`<label class="calc-field">${l}<input type="number" step="any" inputmode="decimal" data-k="${k}" value="${esc(m[k])}"></label>`;
function render(){
 $('#list').innerHTML=S.mats.map(m=>`<div class="card mat${m.on?'':' off'}" data-id="${m.id}">
<div class="top"><input type="checkbox" data-k="on" ${m.on?'checked':''} aria-label="تفعيل المادة"><input type="text" class="nm" data-k="name" value="${esc(m.name)}" placeholder="اسم المادة"><a class="ib" target="_blank" rel="noopener" data-w title="تعريف في ويكيبيديا" href="${esc(href(m))}">ⓘ</a><button class="ib" data-del title="حذف" style="color:var(--bad)">✕</button></div>
<input type="text" class="url" data-k="url" value="${esc(m.url)}" placeholder="رابط ويكيبيديا (اختياري)">
<div class="g calc-grid">${fld('lo','أدنى %',m)}${fld('hi','أعلى %',m)}${fld('price','السعر/كغ',m)}${fld('an','فعال أنيوني %',m)}${fld('no','فعال غير أيوني %',m)}${fld('cap','ربط Ca ملغ/غ',m)}${fld('cur','نسبتك الحالية %',m)}<label class="calc-field">الوظيفة<select data-k="role">${ROLES.map(([k,l])=>`<option value="${k}"${m.role==k?' selected':''}>${l}</option>`).join('')}</select></label></div>
<details style="margin-top:8px"${num(m.ca)||num(m.am)||num(m.sp)?' open':''}><summary class="note">سطحيات أخرى (كاتيوني، أمفوتيري، صابون)</summary><div class="g calc-grid" style="margin-top:6px">${fld('ca','فعال كاتيوني %',m)}${fld('am','فعال أمفوتيري %',m)}${fld('sp','فعال صابون %',m)}</div></details>
<details style="margin-top:8px"${(m.alts||[]).length?' open':''}><summary class="note">بدائل ممكنة (${(m.alts||[]).length})</summary><div style="margin-top:6px">${S.mats.filter(q=>q.id!=m.id).map(q=>`<label style="display:inline-flex;gap:4px;align-items:center;margin:0 0 6px 10px;font-size:13px;color:var(--tx)"><input type="checkbox" data-alt="${q.id}"${(m.alts||[]).includes(q.id)?' checked':''} style="width:auto">${esc(q.name)}${q.on?'':' (خارجية)'}</label>`).join('')}<div class="note">لبديل من خارج التركيبة: أضف مادة جديدة وعطّل مربعها، ثم اختَرها هنا.</div></div></details>
<div class="res"></div></div>`).join('');
 calc()}
const W_=()=>{const w=S.wash,D=num(w.dose),V=num(w.vol),H=num(w.hard),K=num(w.cov);return{D,V,H,K,load:V*H,need:D>0?K*V*H/D:0}};
function asm(A,sol,O,w,ra,rc){
 const hp=A.some(m=>num(m.price)>0);
 const L=['المادة الفعالة تُحسب بالنسبة المدخلة لكل مادة كما هي موردة، دون ضربها بالنقاوة مرة ثانية.',
 'ربط الكالسيوم مجموع خطي (النسبة × قدرة كل مادة) بلا تفاعلات بين المواد. قيمه من ظروف محددة (pH 10–10.5، 30°م) أو نظرية للصودا، وقد يختلف في مائك.',
 'تركيز المادة الفعالة بماء الغسيل يفترض ذوباناً كاملاً دون امتزاز على القماش والأوساخ، فالتركيز الحر الفعلي أقل.',
 'تغطية العسر = سعة الربط في الجرعة ÷ (حجم الماء × العسر). تقدير هندسي وليست ضمان أداء.'];
 if(sol){
  const up=[],dn=[],np=[];
  A.forEach((m,i)=>{const x=sol[i],h=m.hi===''?100:Math.max(num(m.hi),num(m.lo)),l=num(m.lo);
   if(x>1e-6&&!(num(m.price)>0))np.push(m.name);
   if(h>l&&x>=h-1e-6)up.push(m.name);else if(l>0&&h>l&&x<=l+1e-6)dn.push(m.name)});
  const why=[];
  if(up.length)why.push('وصلت للحد الأعلى: '+up.join('، '));
  if(dn.length)why.push('بقيت عند الحد الأدنى: '+dn.join('، '));
  if(ra>0&&O.ac-ra<.01)why.push('متطلب المادة الفعالة هو القيد الحاكم');
  if(rc>0&&O.cp-rc<.5)why.push('متطلب ربط الكالسيوم/تغطية العسر هو القيد الحاكم');
  if(why.length)L.unshift('سبب هذا الاقتراح: '+(hp?'اختيار الأرخص ضمن حدودك. ':'')+why.join('؛ ')+'.');
  if(np.length&&hp)L.push('مواد بلا سعر محسوبة بصفر: '+np.join('، ')+'.');
 }
 L.push('اختبر قبل الاعتماد: إزالة البقع على أقمشة قياسية، الذوبان والرواسب، الرطوبة والتكتل والانسيابية، وثبات الإنزيم مع المبيّض والقلوية بالتخزين.');
 L.push('حدود الثقة: حسابات كتلية وقيود فقط، دون أي تنبؤ بأداء الغسيل.');
 $('#asm').innerHTML='<b>افتراضات هذه النتيجة وحدود الثقة</b><ul style="margin:6px 0 0;padding-inline-start:18px">'+L.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'}
function score(A,sol,cm,cx,w){
 const rs=(L,x,ro)=>L.reduce((s,m,i)=>s+(m.role==ro?x[i]:0),0);
 const P=[['تنظيف عام (مادة فعالة %)',10,20,(L,x)=>met(L,x).ac],
 ['تحمّل العسر (×)',w.K,Infinity,(L,x)=>w.load>0?w.D*met(L,x).cp/w.load:null],
 ['القلوية: صودا (%)',5,30,(L,x)=>rs(L,x,'al'),1],
 ['التبييض (%)',0,13,(L,x)=>rs(L,x,'bl'),1],
 ['البروتين: إنزيم (%)',0.1,1.5,(L,x)=>rs(L,x,'en'),1],
 ['منع إعادة الترسب (%)',0,1,(L,x)=>rs(L,x,'ar'),1],
 ['الحشوة (%)',0,40,(L,x)=>rs(L,x,'fl')]];
 const cl=(L,x,p)=>{if(!L)return'—';const v=p[3](L,x);if(v===null)return'—';let s,c='ok';
  if(p[4]&&v<=0){s='غائب';c='bad'}else if(v<p[1]-1e-6){s='أقل';c='bad'}else if(v>p[2]+1e-6){s='أعلى';c='bad'}else s='ضمن';
  return`<span class="${c}">${r(v)} · ${s}</span>`};
 $('#score').innerHTML='<tr><th>الخاصية</th><th>المقترح</th><th>حالتك</th><th>الشائع</th></tr>'+P.map(p=>`<tr><td>${p[0]}</td><td>${cl(sol?A:null,sol,p)}</td><td>${cl(cm.length?cm:null,cx,p)}</td><td>${p[2]===Infinity?'≥ '+r(p[1]):r(p[1])+'–'+r(p[2])}</td></tr>`).join('');
 overall(P,A,sol,cm,cx)}
function overall(P,A,sol,cm,cx){
 const d1=v=>Math.round(v*10)/10;
 const sub=(L,x,p)=>{const v=p[3](L,x);if(v===null)return null;
  if(p[4]&&v<=0)return 0;if(v<p[1])return p[1]>0?v/p[1]:1;if(v>p[2])return Math.max(0,1-(v-p[2])/p[2]);return 1};
 const wa=a=>{let s=0,b=0;a.forEach(([q,k])=>{if(q!==null){s+=q*k;b+=k}});return b?10*s/b:null};
 const sm=(L,x,f)=>L.reduce((s,m,i)=>s+f(m,x[i]),0);
 const has=(L,x,re)=>L.some((m,i)=>x[i]>1e-6&&re.test(m.name||''));
 const ev=(L,x)=>{
  const s=P.map(p=>sub(L,x,p)),nt=[];
  const An=sm(L,x,(m,v)=>v*num(m.an)/100),No=sm(L,x,(m,v)=>v*num(m.no)/100);
  const en=sm(L,x,(m,v)=>m.role=='en'?v:0),bl=sm(L,x,(m,v)=>m.role=='bl'?v:0),fi=sm(L,x,(m,v)=>m.role=='fl'?v:0),ze=sm(L,x,(m,v)=>/زيوليت|zeolite/i.test(m.name||'')?v:0);
  const Ca=sm(L,x,(m,v)=>v*num(m.ca)/100),Sp=sm(L,x,(m,v)=>v*num(m.sp)/100);
  const cov=P[1][3](L,x);let b=0,ph=0,sf=0;
  if((An>0)!=(No>0)){b+=2;nt.push('وجود سطحي أنيوني وغير أيوني معاً أفضل (يخفض CMC ويرفع تحمّل العسر)')}
  else if(An>0){const q=An/No;if(q<1.5||q>5){b+=1.5;nt.push('نسبة أنيوني:غير أيوني '+r(q)+':1 خارج 1.5–5 (أمثلة المصادر 2–4)')}}
  if(An>0&&cov!==null&&cov<1){b+=1.5;nt.push('الأنيوني حساس للعسر وتغطية العسر أقل من 1')}
  if(en>0&&has(L,x,/LAS|SDBS|LABSA|لاس|بنزين/i)){b+=1;nt.push('الإنزيم مع سلفونات الألكيل بنزين: تنبيه توافق (Heliyon)')}
  if(bl>0&&ze>0&&!has(L,x,/MAP/i)){b+=1.5;nt.push('زيوليت A قد يخفض ثبات البيركربونات (براءة Unilever)')}
  if(Ca>0&&An>0){b+=2;nt.push('كاتيوني مع أنيوني قد يكوّنان معقداً يترسب ويفقدان فعاليتهما')}
  if(Ca>0){b+=1;nt.push('الكاتيوني نادر بمساحيق الغسيل: يلتصق بالأوساخ بدل إزالتها (Heliyon)')}
  if(Ca>0&&en>0){b+=1;nt.push('الكاتيوني يضعف ثبات الإنزيمات (Heliyon)')}
  if(Sp>0&&cov!==null&&cov<1){b+=1;nt.push('الصابون يترسب مع العسر وتغطية العسر أقل من 1')}
  if(ze>30){ph+=2;nt.push('زيوليت فوق 30%: مخاطرة ذوبان ورواسب')}
  if(fi>40){ph+=2;nt.push('حشوة فوق 40%')}
  if(has(L,x,/STPP|فوسفات|phosphate/i)){sf+=3;nt.push('فوسفات: عبء بيئي ومقيّد في دول كثيرة')}
  if(has(L,x,/أوكسالات|اوكسالات|oxalate/i)){sf+=1.5;nt.push('أوكسالات: بصمتها البيئية لم تُقيَّم، وتترسب كأوكسالات الكالسيوم')}
  const tc=num(S.req.tc),co=met(L,x).co;
  const parts=[wa([[s[0],2],[s[2],1]]),wa([[s[4],2],[s[0],1]]),wa([[s[1],2],[s[5],1],[s[0],1]]),wa([[s[3],1]]),(An>0||No>0)?Math.max(0,10-b):null,tc>0&&co>0?Math.min(10,10*tc/co):null,Math.max(0,10-ph),Math.max(0,10-sf)];
  let a=0,k=0;parts.forEach((q,i)=>{const wt=1;if(q!==null&&wt>0){a+=wt*q;k+=wt}});
  return{v:k?a/k:null,parts,nt}};
 EV=ev;const o=sol?ev(A,sol):null,c=cm.length?ev(cm,cx):null;
 const put=(id,t)=>{const e=$(id),v=t&&t.v!==null?t.v:null;e.textContent=v!==null?d1(v):'—';e.className='big '+(v!==null?(v>=7?'ok':v<5?'bad':''):'')};
 put('#ovO',o);put('#ovC',c);
 for(let i=0;i<8;i++)$('#os'+i).textContent=o&&o.parts[i]!==null?d1(o.parts[i]):'—';
 for(let i=0;i<8;i++)$('#oc'+i).textContent=c&&c.parts[i]!==null?d1(c.parts[i]):'—';
 const li=(t,pre)=>t?t.nt.map(n=>'<li>'+pre+esc(n)+'</li>').join(''):'';
 $('#ovN').innerHTML=(li(o,'المقترح: ')+li(c,'حالتك: '))||'<li>لا ملاحظات تفاعل.</li>'}
function lpSol(A){
 const n=A.length;if(!n)return null;
 const lo=A.map(m=>num(m.lo)),hi=A.map(m=>m.hi===''?100:Math.max(num(m.hi),num(m.lo)));
 const sLo=lo.reduce((a,b)=>a+b,0),sHi=hi.reduce((a,b)=>a+b,0);
 if(sLo>100+1e-9||sHi<100-1e-9)return null;
 const dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
 const a=A.map(m=>ACT(m)/100),c=A.map(m=>num(m.cap)/100),qa=A.map(m=>num(m.an)/100),qn=A.map(m=>num(m.no)/100),p=A.map(m=>num(m.price));
 const rows=[{a:Array(n).fill(1),op:'=',b:100-sLo}];
 A.forEach((_,i)=>{const e=Array(n).fill(0);e[i]=1;rows.push({a:e,op:'<=',b:hi[i]-lo[i]})});
 [[a,num(S.req.act)],[c,Math.max(num(S.req.cap),W_().need)],[qa,num(S.req.an)],[qn,num(S.req.no)]].forEach(([v,q])=>{if(q>0)rows.push({a:v,op:'>=',b:q-dot(v,lo)})});
 const y=simplex(p,rows);return y?y.map((v,i)=>lo[i]+v):null}
function altTable(A,sol){
 const T=$('#altT'),pairs=[];
 A.forEach(m=>(m.alts||[]).forEach(id=>{const y=S.mats.find(q=>q.id==id);if(y&&y!==m)pairs.push([m,y])}));
 if(!pairs.length){T.innerHTML='<tr><td>اختر بدائل من بطاقة أي مادة (قسم «بدائل ممكنة»).</td></tr>';return}
 const base=sol&&EV?EV(A,sol):null,bc=sol?met(A,sol).co:null,H=q=>q.hi===''?100:num(q.hi);
 const fx=(v,u)=>v===null?'—':(v>0?'+':'')+r(v)+u;
 const rows=pairs.map(([x,y])=>{
  const A2=A.filter(q=>q!==x).map(q=>q===y?Object.assign({},q,{hi:H(q)+H(x)}):q);
  if(!A.includes(y))A2.push(Object.assign({},y,{on:1}));
  const s2=lpSol(A2),nm=esc(x.name)+' ← '+esc(y.name);
  if(!s2)return '<tr><td>'+nm+'</td><td colspan="4" class="bad">لا يتحقق التوازن ضمن الحدود</td></tr>';
  const m2=met(A2,s2),e2=EV(A2,s2),dc=bc>0?(m2.co-bc)/bc*100:null,dv=base&&base.v!==null&&e2.v!==null?e2.v-base.v:null;
  return '<tr><td>'+nm+'</td><td>'+r(m2.co)+'</td><td class="'+(dc!==null&&dc>.5?'bad':dc!==null&&dc<-.5?'ok':'')+'">'+fx(dc,'%')+'</td><td>'+(e2.v===null?'—':r(e2.v))+'</td><td class="'+(dv!==null&&dv<-.05?'bad':dv!==null&&dv>.05?'ok':'')+'">'+fx(dv,'')+'</td></tr>'});
 T.innerHTML='<tr><th>الاستبدال</th><th>تكلفة/كغ</th><th>Δ التكلفة</th><th>المؤشر</th><th>Δ المؤشر</th></tr>'+rows.join('')}
function met(list,x){let t=0,ac=0,cp=0,co=0,an=0,no=0,ca=0,am=0,sp=0;list.forEach((m,i)=>{ca+=num(m.ca)/100*x[i];am+=num(m.am)/100*x[i];sp+=num(m.sp)/100*x[i];t+=x[i];an+=num(m.an)/100*x[i];no+=num(m.no)/100*x[i];ac+=ACT(m)/100*x[i];cp+=num(m.cap)/100*x[i];co+=num(m.price)*x[i]/100});return{t,ac,cp,co,an,no,ca,am,sp}}
function calc(){
 const A=S.mats.filter(m=>m.on),n=A.length;
 const lo=A.map(m=>num(m.lo)),hi=A.map(m=>m.hi===''?100:Math.max(num(m.hi),num(m.lo)));
 const sLo=lo.reduce((a,b)=>a+b,0),sHi=hi.reduce((a,b)=>a+b,0);
 let sol=null,msg='';
 if(!n)msg='فعّل مادة واحدة على الأقل.';
 else if(sLo>100+1e-9)msg=`مجموع الحدود الدنيا ${r(sLo)}% أكبر من 100%.`;
 else if(sHi<100-1e-9)msg=`مجموع الحدود العليا ${r(sHi)}% أقل من 100%. ارفع الحد الأعلى لمادة أو أضف حشوة.`;
 else{
  const a=A.map(m=>ACT(m)/100),c=A.map(m=>num(m.cap)/100),p=A.map(m=>num(m.price));
  const dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
  const rows=[{a:Array(n).fill(1),op:'=',b:100-sLo}];
  A.forEach((_,i)=>{const e=Array(n).fill(0);e[i]=1;rows.push({a:e,op:'<=',b:hi[i]-lo[i]})});
  const ra=num(S.req.act),rc=Math.max(num(S.req.cap),W_().need);
  if(ra>0)rows.push({a:a.slice(),op:'>=',b:ra-dot(a,lo)});
  if(rc>0)rows.push({a:c.slice(),op:'>=',b:rc-dot(c,lo)});
  const qa=A.map(m=>num(m.an)/100),qn=A.map(m=>num(m.no)/100),qAn=num(S.req.an),qNo=num(S.req.no);
  if(qAn>0)rows.push({a:qa,op:'>=',b:qAn-dot(qa,lo)});
  if(qNo>0)rows.push({a:qn,op:'>=',b:qNo-dot(qn,lo)});
  const y=simplex(p,rows);
  if(y)sol=y.map((v,i)=>lo[i]+v);
  else msg='لا يوجد حل ضمن هذه الحدود والمتطلبات. ارفع الحد الأعلى للمواد الفعّالة أو خفّض المتطلبات (أو العسر أو هامش التغطية).';
 }
 const noPrice=A.length&&!A.some(m=>num(m.price)>0);
 $('#warn').innerHTML=(msg?`<div class="msg e">${msg}</div>`:'')+(sol&&noPrice?'<div class="msg">لم تُدخل أسعاراً، فالنتيجة تحقق القيود فقط. أدخل السعر/كغ لأقل تكلفة.</div>':'');
 const cards=document.querySelectorAll('.mat');
 S.mats.forEach((m,k)=>{const el=cards[k].querySelector('.res');const i=A.indexOf(m);
  el.textContent=sol&&i>=0?`المقترح: ${r(sol[i])}% = ${r(sol[i]*S.batch/100)} كغ`:''});
 const cm=S.mats.filter(m=>m.cur!==''),cx=cm.map(m=>num(m.cur));
 const O=sol?met(A,sol):null,C=cm.length?met(cm,cx):null;
 const ra=num(S.req.act),rc=Math.max(num(S.req.cap),W_().need),B=num(S.batch),rAn=num(S.req.an),rNo=num(S.req.no);
 const w=W_(),wl=x=>w.V>0?r(10*w.D*x.ac/w.V):'—',cv=x=>{if(!(w.load>0))return'—';const q=w.D*x.cp/w.load;return`<span class="${cl(q,w.K)}">${r(q)}×</span>`};
 const cl=(v,req)=>req>0?(v>=req-1e-6?'ok':'bad'):'';
 const cell=(X,f)=>X?f(X):'—';
 $('#sum').innerHTML=`<tr><th>المؤشر</th><th>المقترح</th><th>حالتك</th><th>المطلوب</th></tr>
<tr><td>المجموع %</td><td>${cell(O,x=>r(x.t))}</td><td>${cell(C,x=>`<span class="${Math.abs(x.t-100)<.01?'ok':'bad'}">${r(x.t)}</span>`)}</td><td>100</td></tr>
<tr><td>مادة فعالة للتنظيف %</td><td>${cell(O,x=>`<span class="${cl(x.ac,ra)}">${r(x.ac)}</span>`)}</td><td>${cell(C,x=>`<span class="${cl(x.ac,ra)}">${r(x.ac)}</span>`)}</td><td>${ra>0?'≥ '+ra:'—'}</td></tr>
<tr><td>أنيوني فعال %</td><td>${cell(O,x=>`<span class="${cl(x.an,rAn)}">${r(x.an)}</span>`)}</td><td>${cell(C,x=>`<span class="${cl(x.an,rAn)}">${r(x.an)}</span>`)}</td><td>${rAn>0?'≥ '+rAn:'—'}</td></tr>
<tr><td>غير أيوني فعال %</td><td>${cell(O,x=>`<span class="${cl(x.no,rNo)}">${r(x.no)}</span>`)}</td><td>${cell(C,x=>`<span class="${cl(x.no,rNo)}">${r(x.no)}</span>`)}</td><td>${rNo>0?'≥ '+rNo:'—'}</td></tr>${[['ca','كاتيوني'],['am','أمفوتيري'],['sp','صابون']].map(([k,l])=>(O&&O[k]>0)||(C&&C[k]>0)?`
<tr><td>${l} فعال %</td><td>${cell(O,x=>r(x[k]))}</td><td>${cell(C,x=>r(x[k]))}</td><td></td></tr>`:'').join('')}
<tr><td>ربط Ca ملغ/غ</td><td>${cell(O,x=>`<span class="${cl(x.cp,rc)}">${r(x.cp)}</span>`)}</td><td>${cell(C,x=>`<span class="${cl(x.cp,rc)}">${r(x.cp)}</span>`)}</td><td>${rc>0?'≥ '+r(rc):'—'}</td></tr>
<tr><td>مادة فعالة بماء الغسيل (ملغ/لتر)</td><td>${cell(O,x=>wl(x))}</td><td>${cell(C,x=>wl(x))}</td><td></td></tr>
<tr><td>تغطية العسر (×)</td><td>${cell(O,x=>cv(x))}</td><td>${cell(C,x=>cv(x))}</td><td>${w.K>0?'≥ '+w.K:'—'}</td></tr>
<tr><td>التكلفة/كغ</td><td>${cell(O,x=>r(x.co))}</td><td>${cell(C,x=>r(x.co))}</td><td></td></tr>
<tr><td>تكلفة الدفعة</td><td>${cell(O,x=>r(x.co*B))}</td><td>${cell(C,x=>r(x.co*B))}</td><td></td></tr>`;
 asm(A,sol,O,w,ra,rc);
 LAST={A,sol,cm,cx};
 score(A,sol,cm,cx,w);
 altTable(A,sol);
 save()}
$('#list').addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(t.dataset.alt){const m0=S.mats.find(x=>x.id==t.closest('.mat').dataset.id),a=+t.dataset.alt;m0.alts=(m0.alts||[]).filter(x=>x!=a);if(t.checked)m0.alts.push(a);calc();return}if(!k)return;
 const m=S.mats.find(x=>x.id==t.closest('.mat').dataset.id);
 if(k=='on'){m.on=t.checked?1:0;t.closest('.mat').classList.toggle('off',!m.on)}else m[k]=t.value;
 if(k=='name'||k=='url')t.closest('.mat').querySelector('[data-w]').href=href(m);
 calc()});
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;
 const i=S.mats.findIndex(x=>x.id==b.closest('.mat').dataset.id);const gone=S.mats.splice(i,1)[0].id;S.mats.forEach(q=>q.alts=(q.alts||[]).filter(x=>x!=gone));render()});
$('#add').onclick=()=>{S.mats.push(M('مادة جديدة','',1,0,100,0,0));render();const l=document.querySelectorAll('.mat .nm');const f=l[l.length-1];f.scrollIntoView({block:'center'});f.select()};
$('#reset').onclick=()=>{S.mats=defMats();render()};
[['batch','batch'],['rAct','act'],['rCap','cap'],['rTc','tc'],['rAn','an'],['rNo','no']].forEach(([i,k])=>{const el=$('#'+i);el.value=k=='batch'?S.batch:S.req[k];
 el.addEventListener('input',()=>{if(k=='batch')S.batch=el.value;else S.req[k]=el.value;calc()})});
[['wD','dose'],['wV','vol'],['wH','hard'],['wK','cov']].forEach(([i,k])=>{const el=$('#'+i);el.value=S.wash[k];el.addEventListener('input',()=>{S.wash[k]=el.value;calc()})});
/* ===== حفظ التركيبة الحالية + عرضها في نافذة منبثقة (localStorage) ===== */
const STORE_KEY='ci_calc_saved_formulas';
const readSaved=()=>{try{const a=JSON.parse(localStorage.getItem(STORE_KEY));return Array.isArray(a)?a:[]}catch(e){return[]}};
const fmtDate=ts=>{try{return new Date(ts).toLocaleString('ar-JO',{dateStyle:'medium',timeStyle:'short'})}catch(e){return String(ts)}};
const showSaveMsg=t=>{$('#saveMsg').textContent=t};

/* حفظ مباشر بلا أي شرط: يأخذ لقطة من الحالة الحالية للحاسبة */
function saveCurrent(){
 const A=LAST.A,sol=LAST.sol,cm=LAST.cm,cx=LAST.cx,w=W_();
 const summary=(L,x)=>{const m=met(L,x),e=EV(L,x);return{act:r(m.ac),an:r(m.an),no:r(m.no),cap:r(m.cp),cov:w.load>0?r(w.D*m.cp/w.load):null,cost:r(m.co),batchCost:r(m.co*num(S.batch)),overall:e&&e.v!==null?r(e.v):null}};
 const all=readSaved();
 all.push({
  id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),
  ts:new Date().toISOString(),
  name:'تركيبة '+(all.length+1),
  batch:num(S.batch),
  req:{act:num(S.req.act),an:num(S.req.an),no:num(S.req.no),cap:num(S.req.cap),tc:num(S.req.tc)},
  wash:{dose:w.D,vol:w.V,hard:w.H,cov:w.K},
  opt:sol?summary(A,sol):null,
  cur:cm.length?summary(cm,cx):null,
  mats:S.mats.map(m=>{const i=A.indexOf(m);return{name:m.name,on:m.on?1:0,lo:num(m.lo),hi:m.hi===''?100:num(m.hi),price:num(m.price),opt:sol&&i>=0?r(sol[i]):null,cur:m.cur===''?null:num(m.cur)}})
 });
 try{localStorage.setItem(STORE_KEY,JSON.stringify(all))}
 catch(e){showSaveMsg('تعذّر الحفظ: المتصفح يمنع التخزين المحلي.');return}
 refreshCount();showSaveMsg('تم حفظ التركيبة الحالية ('+all.length+')')}

function refreshCount(){$('#logCount').textContent=readSaved().length}

/* النافذة المنبثقة: تُضاف إلى body حتى تظهر فوق النافبار */
const lgOv=document.createElement('div');
lgOv.className='cilog-overlay';lgOv.id='cilog-modal';lgOv.setAttribute('aria-hidden','true');
lgOv.innerHTML='<div class="cilog-modal" role="dialog" aria-modal="true" aria-labelledby="cilog-title">'
 +'<div class="cilog-head"><div><h2 id="cilog-title">سجل التجارب</h2><p class="cilog-sub" id="cilog-sub"></p></div>'
 +'<button type="button" class="cilog-close" aria-label="إغلاق">&times;</button></div>'
 +'<div class="cilog-body" id="cilog-body"></div></div>';
document.body.appendChild(lgOv);
let lgLast=null;
const nv=x=>x===null||x===undefined?'—':esc(x);

function renderLog(){
 const ds=readSaved().slice().reverse();
 $('#cilog-sub').textContent='عدد التركيبات المحفوظة: '+ds.length;
 $('#cilog-body').innerHTML=ds.length?ds.map(q=>{
  const blk=(t,s)=>'<div class="cilog-sum"><h4>'+t+'</h4>'+(s?'<div class="cilog-kv"><span>مادة فعالة %<b>'+nv(s.act)+'</b></span><span>ربط Ca<b>'+nv(s.cap)+'</b></span><span>تغطية العسر<b>'+(s.cov===null?'—':esc(s.cov)+'×')+'</b></span><span>تكلفة/كغ<b>'+nv(s.cost)+'</b></span><span>تكلفة الدفعة<b>'+nv(s.batchCost)+'</b></span><span>المؤشر<b>'+(s.overall===null?'—':esc(s.overall)+' / 10')+'</b></span></div>':'<p class="cilog-none">لا توجد بيانات</p>')+'</div>';
  const rows=(q.mats||[]).filter(m=>m.on||m.cur!==null).map(m=>'<tr><td>'+esc(m.name)+'</td><td>'+nv(m.opt)+'</td><td>'+nv(m.cur)+'</td><td>'+esc(m.lo)+' – '+esc(m.hi)+'</td><td>'+(m.price>0?esc(m.price):'—')+'</td></tr>').join('');
  const w=q.wash||{};
  return '<article class="cilog-item" data-id="'+esc(q.id)+'">'
   +'<div class="cilog-item-top"><div><h3>'+esc(q.name)+'</h3><div class="cilog-meta">'+esc(fmtDate(q.ts))+'</div></div>'
   +'<button type="button" class="cilog-del" data-del>حذف</button></div>'
   +'<p class="cilog-ctx">الدفعة: '+nv(q.batch)+' كغ · الجرعة: '+nv(w.dose)+' غ · الماء: '+nv(w.vol)+' لتر · العسر: '+nv(w.hard)+' ملغ/لتر</p>'
   +'<div class="cilog-sums">'+blk('المقترح',q.opt)+blk('حالتك',q.cur)+'</div>'
   +'<div class="cilog-tablewrap"><table class="cilog-table"><thead><tr><th>المادة</th><th>المقترح %</th><th>حالتك %</th><th>الحدود %</th><th>السعر/كغ</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
   +'</article>'}).join('')
  :'<div class="cilog-empty"><p>لا توجد تركيبات محفوظة بعد.</p><small>اضغط «حفظ التركيبة الحالية» لحفظ التركيبة الظاهرة في الحاسبة.</small></div>'}

function openLog(){lgLast=document.activeElement;renderLog();lgOv.classList.add('open');lgOv.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');lgOv.querySelector('.cilog-close').focus()}
function closeLog(){lgOv.classList.remove('open');lgOv.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open');lgLast&&lgLast.focus&&lgLast.focus()}

$('#saveFormula').addEventListener('click',saveCurrent);
$('#logOpen').addEventListener('click',openLog);
lgOv.querySelector('.cilog-close').addEventListener('click',closeLog);
lgOv.addEventListener('mousedown',e=>{e.target===lgOv&&closeLog()});
document.addEventListener('keydown',e=>{e.key==='Escape'&&lgOv.classList.contains('open')&&closeLog()});
$('#cilog-body').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;
 const id=b.closest('[data-id]').dataset.id;
 try{localStorage.setItem(STORE_KEY,JSON.stringify(readSaved().filter(q=>String(q.id)!==id)))}catch(x){}
 refreshCount();renderLog();$('#cilog-sub').textContent='عدد التركيبات المحفوظة: '+readSaved().length});
refreshCount();
render();
})();
