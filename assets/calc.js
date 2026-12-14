{
// Tax figures. Update every year: IRS inflation figures (Oct/Nov), mileage rate (Dec).
const Y={
 2026:{sd:{s:16100,j:32200},b:{s:[12400,50400,105700,201775,256225,640600],j:[24800,100800,211400,403550,512450,768700]},wb:184500,due:['Apr 15, 2026','Jun 15, 2026','Sep 15, 2026','Jan 15, 2027'],mile:[.725,.76]},
 2027:{sd:{s:16600,j:33200},b:{s:[12800,52025,109125,208325,264550,661375],j:[25600,104050,218250,416650,529100,793650]},wb:192300,due:['Apr 15, 2027','Jun 15, 2027','Sep 15, 2027','Jan 18, 2028'],mile:[.76,.76],mileTbd:true}};
const R=[.10,.12,.22,.24,.32,.35,.37];
const num=v=>{const n=parseFloat(String(v).replace(/[^0-9.]/g,''));return isFinite(n)?n:0};
const $=n=>'$'+Math.round(n).toLocaleString('en-US');
const pct=n=>(Math.round(n*1000)/10)+'%';
const cents=r=>(Math.round(r*1000)/10)+' cents';
function itax(t,y,st){const c=Y[y].b[st];let tax=0,lo=0;for(let i=0;i<R.length;i++){const hi=i<c.length?c[i]:Infinity;if(t>lo)tax+=(Math.min(t,hi)-lo)*R[i];lo=hi}return tax}
function setax(net,w2,y,st){const base=net*.9235;if(base<400)return{ss:0,med:0,add:0,tot:0};const ss=Math.min(base,Math.max(0,Y[y].wb-w2))*.124,med=base*.029,thr=st==='j'?250000:200000,add=Math.max(0,base-Math.max(0,thr-w2))*.009;return{ss,med,add,tot:ss+med+add}}
function full(net,w2,y,st){const se=setax(net,w2,y,st),half=(se.ss+se.med)/2,agi=w2+net-half,pre=Math.max(0,agi-Y[y].sd[st]),qbi=Math.min(.2*Math.max(0,net-half),.2*pre),ti=Math.max(0,pre-qbi),it=itax(ti,y,st),it0=itax(Math.max(0,w2-Y[y].sd[st]),y,st);return{se,it,it0,agi,ti}}
const bars=rows=>{const m=Math.max(...rows.map(r=>r[1]),1);return'<div class="bars">'+rows.map(([l,v])=>`<div class="bar"><p><span>${l}</span><b>${$(v)}</b></p><i style="width:${Math.max(2,v/m*100)}%"></i></div>`).join('')+'</div>'};
const C={
 aside(f){const y=f.yr,st=f.st,net=num(f.net),w2=num(f.w2),sr=num(f.sr)/100,r=full(net,w2,y,st),fed=r.it-r.it0,state=net*sr,tot=r.se.tot+fed+state,p=net>0?tot/net:0;
  return`<p class="sub">Set aside about</p><div class="big">${pct(p)}</div><p class="sub">of every dollar you make from your side hustle, about ${$(tot)} for ${y}.</p>
  <div class="kpis"><div><b>${$(tot/12)}</b><span>per month</span></div><div><b>${$(tot/4)}</b><span>per quarter</span></div><div><b>${$(p*100)}</b><span>from each $100 payout</span></div></div>
  ${bars([['Self-employment tax',r.se.tot],['Extra federal income tax',fed],['State income tax (estimate)',state]])}
  <p class="tip">Easy rule: move ${pct(Math.ceil(p*100)/100)} of each payout into a separate savings account the day it lands.</p>`},
 qtr(f){const y=f.yr,st=f.st,net=num(f.net),w2=num(f.w2),wh=num(f.wh),ly=num(f.ly),r=full(net,w2,y,st),tot=r.it+r.se.tot,need90=tot*.9,safe=f.ly===''?Infinity:ly*(r.agi>150000?1.1:1),req=Math.min(need90,safe),pay=Math.max(0,req-wh),q=pay/4,owe=tot-wh;
  if(owe<1000)return`<p class="sub">You probably don't need quarterly payments.</p><div class="big">${$(Math.max(0,owe))}</div><p class="sub">Expected amount due when you file, under the $1,000 line. Your W-2 withholding covers most of it.</p>`;
  return`<p class="sub">Pay about</p><div class="big">${$(q)}</div><p class="sub">each quarter for ${y}, ${$(pay)} in total.</p>
  <ul class="steps">${Y[y].due.map((d,i)=>`<li${i===0?' class="next"':''}><span>Payment ${i+1}, due ${d}</span><b>${$(q)}</b></li>`).join('')}</ul>
  <div class="kpis"><div><b>${$(tot)}</b><span>total federal tax</span></div><div><b>${$(wh)}</b><span>already withheld</span></div><div><b>${$(req)}</b><span>${safe<need90?'safe harbor, from last year':'90% of this year'}</span></div></div>
  <p class="note">Covers federal tax only. Most states have their own estimated payments on similar dates.</p>`},
 se(f){const y=f.yr,net=num(f.net),w2=num(f.w2),s=setax(net,w2,y,'s');
  return`<p class="sub">Self-employment tax</p><div class="big">${$(s.tot)}</div><p class="sub">${net>0?pct(s.tot/net)+' of your profit':''}. Half, ${$((s.ss+s.med)/2)}, comes off your income for income tax.</p>
  ${bars([['Social Security (12.4%)',s.ss],['Medicare (2.9%)',s.med],['Additional Medicare (0.9%)',s.add]])}`},
 mi(f){const y=f.yr||'2026',[r1,r2]=Y[y].mile,m1=num(f.m1),m2=num(f.m2),mi=m1+m2,d=m1*r1+m2*r2,save=d*(.9235*.153+num(f.br)+num(f.sr)/100);
  const how=Y[y].mileTbd?`${mi.toLocaleString('en-US')} miles at ${cents(r1)}, the latest IRS rate. The IRS has not set the ${y} rate yet; this page will update when it does.`
   :r1===r2?`${mi.toLocaleString('en-US')} miles at ${cents(r1)} (${y} IRS rate).`
   :`${m1.toLocaleString('en-US')} miles at ${cents(r1)} (Jan to Jun) plus ${m2.toLocaleString('en-US')} at ${cents(r2)} (Jul to Dec).`;
  return`<p class="sub">Your deduction</p><div class="big">${$(d)}</div><p class="sub">${how}</p>
  <div class="kpis"><div><b>${$(save)}</b><span>tax saved, about</span></div><div><b>${$(save/12)}</b><span>per month</span></div><div><b>${$(mi?save/mi*100:0)}</b><span>saved per 100 miles</span></div></div>
  <p class="tip">That saving includes self-employment tax, which a lot of drivers forget. Every logged mile lowers both taxes.</p>`}};
const KEY='gtc-inputs';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function run(fm){const c=fm.dataset.c,f={};for(const el of fm.elements)if(el.name)f[el.name]=el.value;document.getElementById('o-'+c).innerHTML=C[c](f);saved[c]=f;try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}}
for(const fm of document.querySelectorAll('form[data-c]')){const s=saved[fm.dataset.c];if(s)for(const el of fm.elements)if(el.name&&s[el.name]!==undefined)el.value=s[el.name];fm.addEventListener('input',()=>run(fm));fm.addEventListener('submit',e=>e.preventDefault());run(fm)}
// Folder links ("../mileage/") need an explicit index.html when the site is opened from files or a preview host.
const SITE_HOST='sidegigtaxcalc.com';
if(location.hostname.replace(/^www\./,'')!==SITE_HOST&&!location.hostname.endsWith('github.io'))for(const a of document.querySelectorAll('a[href$="/"]'))if(!/^https?:/.test(a.getAttribute('href')))a.setAttribute('href',a.getAttribute('href')+'index.html');
if(typeof module!=='undefined')module.exports={full,setax,Y};
}
