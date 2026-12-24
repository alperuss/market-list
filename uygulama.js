{
const $=i=>document.getElementById(i),S=window.SOZLUK,C=window.CIZIM;
const depo={al(k,v){try{return JSON.parse(localStorage.getItem('market-'+k))??v}catch{return v}},koy(k,v){try{localStorage.setItem('market-'+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
/* "Süt", "sut" ve "SÜT" aynı sayılsın */
const duz=s=>String(s).replace(/[İI]/g,'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[’']/g,'').replace(/\s+/g,' ').trim();
let en=depo.al('dil','tr')=='en';
const y=(t,e)=>en?e:t,buyuk=s=>s&&s[0].toLocaleUpperCase(en?'en':'tr')+s.slice(1);

/* sözlük */
const REY=S.REYON.map(r=>r[0]),reyAd=r=>S.REYON.find(x=>x[0]==r)[en?2:1];
const URUN={},TAM=new Map(),KOK=[];
for(const r in S.URUN)for(const u of S.URUN[r].split(';')){const [tr,e,p]=u.split('|'),k=duz(tr);URUN[k]={k,tr,en:e,p,r};}
const tekil=s=>s.replace(/ies$/,'y').replace(/(o|sh|ch|ss)es$/,'$1').replace(/([^s])s$/,'$1');
for(const u of Object.values(URUN)){TAM.set(u.k,[u,u.tr])}
for(const u of Object.values(URUN)){const e=duz(u.en);if(!TAM.has(e))TAM.set(e,[u,u.en]);if(!TAM.has(tekil(e)))TAM.set(tekil(e),[u,null])}
for(const r in S.KOK)for(const k of S.KOK[r].split(' '))KOK.push([k.replace('=',''),r,k[0]=='=']);
for(const [k,[u]] of TAM)if(!k.includes(' '))KOK.push([k,u.r,k.length<4,u]);
const COK=[...TAM].filter(([k])=>k.includes(' ')).sort((a,b)=>b[0].length-a[0].length);

/* kayıtlar */
let ogr=depo.al('reyon',{}),gecmis=depo.al('gecmis',{}),son=depo.al('son',[]),liste=temiz(depo.al('liste',[]));
function temiz(L){return(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.ad=='string'&&x.ad.trim()).map(x=>({id:String(x.id||kimlik()),ad:x.ad,m:typeof x.m=='string'?x.m:'',r:REY.includes(x.r)?x.r:'diger',s:URUN[x.s]?x.s:'',d:x.d=='en'?'en':'tr',ok:!!x.ok}))}
function kimlik(){kimlik.n=(kimlik.n||0)+1;return Date.now().toString(36)+kimlik.n}
const kaydet=()=>depo.koy('liste',liste);
const anahtar=x=>x.s||duz(x.ad);
/* dil değişince bilinen ürünlerin adı da çevrilir; yazdığın dilde yazdığın gibi kalır */
const adi=x=>x.s&&(x.d=='en')!=en?URUN[x.s][en?'en':'tr']:x.ad;

/* adı bilinmeyen ürünün reyonu ve resmi, içindeki tanıdık kelimeden bulunur: "organik domates" */
const GENEL={sebze:'marul',firin:'ekmek',et:'et',sut:'karton:2f74d6',kuru:'paket:d8a24a',atis:'cips:6a35c0',icecek:'sise:19b3a3',donuk:'buz',temizlik:'sprey:2f86e0',bakim:'pompa:e0457b',diger:'kese:dba768'};
const BUL=new Map(),bul=ad=>{const k=duz(ad);if(!BUL.has(k))BUL.set(k,ara(k));return BUL.get(k)};
const reyon=ad=>{const k=duz(ad),t=TAM.get(k);return ogr[t?t[0].k:k]||bul(ad).r};
const resim=x=>bul(x.ad).p||GENEL[x.r];
function ara(k){
 const t=TAM.get(k);if(t)return t[0];
 const w=k.split(/[^a-z0-9]+/).filter(Boolean),d=w.filter(x=>!/^(donuk|donmus|dondurulmus|frozen)$/.test(x));if(d.length<w.length)return{r:'donuk',p:d.length?ara(d.join(' ')).p:''};
 const c=COK.find(([p])=>(' '+k+' ').includes(' '+p+' '));if(c)return c[1][0];
 for(const x of w.reverse()){let b=null;for(const q of KOK)if((q[2]?x==q[0]:x.startsWith(q[0]))&&(!b||q[0].length>b[0].length))b=q;if(b)return b[3]||{r:b[1],p:''}}
 return{r:'diger',p:''}}

/* "2 süt", "süt x2", "1,5 kg domates", "yarım kilo kıyma" */
const BIR='kilogram|kilo|kg|gram|gr|g|litre|litres|liters|liter|lt|l|ml|paket|adet|tane|kutu|şişe|sise|demet|dilim|kavanoz|poşet|poset|torba|düzine|duzine|packs|pack|lbs|lb|oz|dozen|boxes|box|bottles|bottle|bags|bag|cans|can|jars|jar|bunch',SAY='\\d+(?:[.]\\d+)?|yarım|yarim|half';
const ONDE=new RegExp(`^(${SAY})(?:\\s*[x×]\\s*|\\s+|(?=(?:${BIR})\\s))(?:(${BIR})\\.?\\s+)?(.+)$`,'i'),SONDA=new RegExp(`^(.+?)\\s+(?:[x×]\\s*)?(${SAY})\\s*(${BIR})?\\.?$`,'i');
const mik=(n,b)=>(n.replace(/yarim/i,'yarım').replace('.',en?'.':',')+(b?' '+b:'')).toLowerCase();
function ayir(p){
 p=p.replace(/^[\s•*–☐☑✓-]+/,'').replace(/^\d+[.)]\s+/,'').replace(/\s*\((\d[^)]*)\)\s*$/,' $1').replace(/\s+/g,' ').trim();
 if(!p||/:$/.test(p))return null;if(TAM.has(duz(p)))return{ad:p,m:''};
 let a=ONDE.exec(p);if(a)return{ad:a[3],m:mik(a[1],a[2])};
 a=SONDA.exec(p);if(a)return{ad:a[1],m:mik(a[2],a[3])};
 return{ad:p,m:''}}
const bol=t=>t.replace(/(\d),(\d)/g,'$1.$2').split(/[\n,;]+|\s+ve\s+/i);
function urunYap({ad,m}){const t=TAM.get(duz(ad));return{id:kimlik(),ad:(t&&t[1]||buyuk(ad)).slice(0,80),m:m||'',r:reyon(ad),s:t?t[0].k:'',d:en?'en':'tr',ok:false}}
/* listede varsa ikinciyi açmaz: miktarı günceller, alınmışsa geri koyar */
function koy(p){const x=urunYap(p),v=liste.find(q=>anahtar(q)==anahtar(x));if(!v){liste.push(x);return[x,1]}
 const de=v.ok||(x.m&&x.m!=v.m);v.ok=false;if(x.m)v.m=x.m;return[v,de?2:0]}
function ekle(P){P=P.filter(Boolean);if(!P.length)return;const o=P.map(koy);kaydet();ciz();
 const ayni=o.filter(q=>!q[1]);if(ayni.length)not(ayni.length==1?y(`${adi(ayni[0][0])} zaten listede.`,`${adi(ayni[0][0])} is already on the list.`):y(`${ayni.length} şey zaten listedeydi.`,`${ayni.length} items were already on the list.`));
 for(const [x] of o)parla(x.id);const e=document.querySelector(`[data-id="${o[o.length-1][0].id}"]`);if(e){const b=e.getBoundingClientRect(),u=$('form').getBoundingClientRect().bottom;if(b.top<u||b.bottom>innerHeight-90)e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
const parla=i=>document.querySelector(`[data-id="${i}"]`)?.classList.add('yanip');

/* bildirim ve geri alma */
let notT;
function not(m,geri){clearTimeout(notT);const n=$('not');n.innerHTML=`<span>${esc(m)}</span>`+(geri?`<button type="button">${y('Geri al','Undo')}</button>`:'');if(geri)n.querySelector('button').onclick=()=>{notKapat();geri()};notT=setTimeout(notKapat,geri?9000:3500)}
function notKapat(){clearTimeout(notT);$('not').textContent=''}
const kopya=()=>{const e=JSON.stringify([liste,gecmis,son]);return()=>{[liste,gecmis,son]=JSON.parse(e);kaydet();depo.koy('gecmis',gecmis);depo.koy('son',son);ciz()}};

/* çizim */
const KALEM='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.200" fill="currentColor"/><circle cx="12" cy="12" r="2.200" fill="currentColor"/><circle cx="19" cy="12" r="2.200" fill="currentColor"/></svg>';
const satir=x=>`<li class="sat" data-id="${esc(x.id)}"><label><input type="checkbox" id="c-${esc(x.id)}"${x.ok?' checked':''}>${C.resim(resim(x))}<span>${esc(adi(x))}</span></label><button type="button" class="duz" aria-label="${esc(y(`${adi(x)}${x.m?', '+x.m:''}, düzenle`,`Edit ${adi(x)}${x.m?', '+x.m:''}`))}">${x.m?`<span class="etk">${esc(x.m)}</span>`:KALEM}</button></li>`;
const cip=(u,b)=>`<button type="button" class="cip" data-ad="${esc(u)}"${b==null?'':` aria-pressed="${b}"`}>${C.resim(resim({ad:u,r:bul(u).r}))}${esc(u)}</button>`;
function ciz(){
 const kal=liste.filter(x=>!x.ok),al=liste.filter(x=>x.ok);
 $('kalan').innerHTML=kal.length?`<span class="sayi">${kal.length}</span>${y('şey kaldı',kal.length==1?'thing left':'things left')}`:al.length?`<span class="sayi soz">${y('Hepsi tamam','All done')}</span>${y(`${al.length} şey sepette`,`${al.length} in the basket`)}`:`<span class="sayi soz">${y('Listen boş','Nothing yet')}</span>${y('Ne lazım, aşağıya yaz.','Type what you need below.')}`;
 $('liste').innerHTML=REY.map(r=>{const L=kal.filter(x=>x.r==r);return L.length?`<section class="bol"><h2>${esc(reyAd(r))}</h2><ul>${L.map(satir).join('')}</ul></section>`:''}).join('')+(al.length?`<section class="bol sepette"><h2>${y('Sepette','In the basket')}</h2><ul>${al.map(satir).join('')}</ul></section>`:'');
 $('araclar').innerHTML=liste.length?(kal.length?`<button type="button" class="ara" id="gonder">${y('Listeyi gönder','Send the list')}</button>`:'')+`<button type="button" class="ara" id="sil">${y('Hepsini sil','Clear everything')}</button>`:son.length?`<button type="button" class="ara" id="gecen">${y(`Geçen seferki listeyi ekle (${son.length})`,`Add last time’s list (${son.length})`)}</button>`:'';
 sepetCiz();oneri();raf()}
function sepetCiz(){const al=liste.filter(x=>x.ok),kal=liste.length-al.length;C.sepet(al.map(x=>[x.id,resim(x)]));const b=$('bitti');b.hidden=!al.length;b.classList.toggle('hepsi',!!al.length&&!kal);b.textContent=y('Alışveriş bitti, sıfırla','Done shopping, clear')}
function raf(){const v=new Set(liste.map(anahtar));$('raf').innerHTML=REY.map(r=>`<div class="raf"><h3>${esc(reyAd(r))}</h3><div>${Object.values(URUN).filter(u=>u.r==r).slice(0,8).map(u=>cip(u[en?'en':'tr'],v.has(u.k))).join('')}</div></div>`).join('')}

/* öneriler: yazarken eşleşenler, boşken sık alınanlar */
const HAZIR=['sut','ekmek','yumurta','domates','muz','peynir','yogurt','makarna','tavuk','kahve','tuvalet kagidi','sogan'];
const sonParca=()=>{const t=$('yeni').value.replace(/(\d),(\d)/g,'$1.$2'),a=/^([\s\S]*(?:[,;]|\sve\s))?([^,;]*)$/i.exec(t);return a?[a[1]||'',a[2].trim()]:['',t]};
const gAd=g=>adi(g);
function oneri(){
 const v=new Set(liste.map(anahtar)),q=sonParca()[1],p=q&&ayir(q),k=p?duz(p.ad):'';let L=[];
 const G=Object.entries(gecmis).filter(([i])=>k||!v.has(i)).sort((a,b)=>b[1].n-a[1].n||b[1].son-a[1].son);
 if(k){const uy=s=>{s=duz(s);return s.startsWith(k)?2:(' '+s).includes(' '+k)?1:0},E=[];
  for(const [i,g] of G){const n=uy(gAd(g));if(n)E.push([i,gAd(g),n+2])}
  for(const u of Object.values(URUN)){if(E.some(e=>e[0]==u.k))continue;const a=u[en?'en':'tr'],b=u[en?'tr':'en'],n=uy(a),m=uy(b);if(n||m)E.push([u.k,n?a:b,n||m-.5])}
  L=E.sort((a,b)=>b[2]-a[2]||a[1].length-b[1].length).slice(0,8).map(e=>[e[1],v.has(e[0])]);
  /* yazdığın her zaman öneride görünsün: listedekiler ✓ ile, tanımadıkları yazıldığı gibi */
  if(!L.length)L=[[buyuk(p.ad),liste.some(x=>duz(adi(x))==k)]]}
 else{L=G.slice(0,14).map(([,g])=>[gAd(g)]);if(L.length<8)for(const h of HAZIR){const u=URUN[h];if(u&&!v.has(h)&&!gecmis[h])L.push([u[en?'en':'tr']])}}
 const o=$('oneri');o.innerHTML=L.map(([a,b])=>cip(a,b||null)).join('');o.setAttribute('aria-label',k?y('Öneriler','Suggestions'):y('Sık aldıkların','Things you often buy'));if(!k)return;o.scrollLeft=0}

/* olaylar */
$('form').onsubmit=e=>{e.preventDefault();const t=$('yeni').value;if(!t.trim()){$('yeni').focus();return}$('yeni').value='';depo.koy('taslak','');ekle(bol(t).map(ayir))};
$('yeni').oninput=()=>{depo.koy('taslak',$('yeni').value);oneri()};
/* mesajdan kopyalanan liste: her satır ayrı eklenir */
$('yeni').onpaste=e=>{const t=e.clipboardData?.getData('text')||'';if(!/\n/.test(t.trim()))return;e.preventDefault();ekle(bol(t).map(ayir))};
$('oneri').onclick=e=>{const b=e.target.closest('.cip');if(!b)return;const [once,q]=sonParca(),p=q&&ayir(q),yaz=document.activeElement==$('yeni');$('yeni').value='';depo.koy('taslak','');ekle([...bol(once).map(ayir),{ad:b.dataset.ad,m:p?p.m:''}]);if(yaz)$('yeni').focus({preventScroll:true})};
$('raf').onclick=e=>{const b=e.target.closest('.cip');if(!b)return;const x=urunYap({ad:b.dataset.ad}),i=liste.findIndex(q=>anahtar(q)==anahtar(x)),yer=b.getBoundingClientRect().top,ad=b.dataset.ad;if(i<0)liste.push(x);else liste.splice(i,1);kaydet();ciz();
 /* üstteki liste uzayınca parmağının altındaki düğme kaymasın */
 const n=[...$('raf').querySelectorAll('.cip')].find(c=>c.dataset.ad==ad);scrollBy(0,n.getBoundingClientRect().top-yer);n.focus({preventScroll:true})};
let cizT;
$('liste').onchange=e=>{const l=e.target.closest('.sat'),x=l&&liste.find(q=>q.id==l.dataset.id);if(!x)return;x.ok=e.target.checked;kaydet();sepetCiz();
 /* yanlış dokunduysan düzeltecek kadar bekler, sonra yerine taşır */
 clearTimeout(cizT);cizT=setTimeout(()=>{const f=document.activeElement?.id,s=scrollY;ciz();scrollTo(0,s);if(f?.startsWith('c-'))$(f)?.focus({preventScroll:true})},700)};
$('liste').onclick=e=>{const b=e.target.closest('.duz');if(b)ac(b.closest('.sat').dataset.id)};
$('bitti').onclick=()=>{clearTimeout(cizT);const g=kopya(),al=liste.filter(x=>x.ok),kal=liste.filter(x=>!x.ok);if(!al.length)return;
 for(const x of al){const k=anahtar(x),o=gecmis[k];gecmis[k]={ad:x.ad,s:x.s,d:x.d,n:(o?.n||0)+1,son:Date.now()}}
 son=al.map(x=>({...x,ok:false}));liste=kal;kaydet();depo.koy('gecmis',gecmis);depo.koy('son',son);C.git();ciz();scrollTo(0,0);
 not(kal.length?y(`Aldıkların silindi. Almadığın ${kal.length} şey listede kaldı.`,`Cleared. ${kal.length} you didn’t get ${kal.length==1?'is':'are'} still on the list.`):y('Liste sıfırlandı.','List cleared.'),g)};
$('araclar').onclick=e=>{const i=e.target.closest('button')?.id;
 if(i=='sil'){const g=kopya();liste=[];kaydet();ciz();scrollTo(0,0);not(y('Bütün liste silindi.','The whole list is cleared.'),g)}
 else if(i=='gecen'){const g=kopya();for(const x of temiz(son))if(!liste.some(q=>anahtar(q)==anahtar(x)))liste.push({...x,id:kimlik(),ok:false});kaydet();ciz();not(y('Geçen seferki liste eklendi.','Last time’s list is added.'),g)}
 else if(i=='gonder')gonder()};
async function gonder(){
 const m=y('Market listesi','Grocery list')+':\n'+REY.flatMap(r=>liste.filter(x=>!x.ok&&x.r==r)).map(x=>`• ${adi(x)}${x.m?` (${x.m})`:''}`).join('\n');
 if(navigator.share)try{await navigator.share({text:m});return}catch(e){if(e.name=='AbortError')return}
 try{try{await navigator.clipboard.writeText(m)}catch{const a=document.createElement('textarea');a.value=m;a.style='position:fixed;top:0;opacity:0';document.body.append(a);a.select();const o=document.execCommand('copy');a.remove();if(!o)throw 0}not(y('Liste kopyalandı. Mesaja yapıştırabilirsin.','List copied. Paste it into a message.'))}catch{not(y('Bu ekranda gönderme kapalı.','Sending is blocked on this screen.'))}}

/* düzenleme */
let acik;
function ac(i){const x=liste.find(q=>q.id==i);if(!x)return;clearTimeout(cizT);acik=i;$('dAd').value=adi(x);$('dMik').value=x.m;$('dRey').innerHTML=REY.map(r=>`<option value="${r}"${r==x.r?' selected':''}>${esc(reyAd(r))}</option>`).join('');$('duzen').showModal();$('dBas').tabIndex=-1;$('dBas').focus()}
const adim=n=>{const a=/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/.exec($('dMik').value);if(!a){$('dMik').value=n>0?($('dMik').value.trim()?$('dMik').value:'2'):'';return}
 const st=/^(g|gr|gram|ml)$/i.test(a[2])?100:1,v=Math.round((parseFloat(a[1].replace(',','.'))+n*st)*100)/100;$('dMik').value=v>0?String(v).replace('.',en?'.':',')+(a[2]?' '+a[2]:''):''};
$('dArti').onclick=()=>adim(1);$('dEksi').onclick=()=>adim(-1);
$('dForm').onsubmit=e=>{e.preventDefault();const x=liste.find(q=>q.id==acik),ad=$('dAd').value.trim();if(x&&ad){
 if(ad!=adi(x)){const u=urunYap({ad});x.ad=u.ad;x.s=u.s;x.d=u.d;if($('dRey').value==x.r)$('dRey').value=u.r}
 const r=$('dRey').value;if(r!=reyon(x.ad)){ogr[anahtar(x)]=r;depo.koy('reyon',ogr)}x.r=r;x.m=$('dMik').value.trim();kaydet()}$('duzen').close();ciz();parla(acik)};
$('dSil').onclick=()=>{const x=liste.find(q=>q.id==acik),g=kopya();liste=liste.filter(q=>q.id!=acik);kaydet();$('duzen').close();ciz();if(x)not(y(`${adi(x)} listeden çıktı.`,`${adi(x)} removed.`),g)};
$('dKapat').onclick=()=>$('duzen').close();
$('duzen').onclick=e=>{if(e.target==$('duzen'))$('duzen').close()};
$('duzen').onclose=()=>{const i=acik;document.querySelector(`[data-id="${i}"] .duz`)?.focus({preventScroll:true})};

/* dil */
const ILK=new Map();
function dilCiz(){document.documentElement.lang=en?'en':'tr';document.title=y('Market listesi','Grocery list');
 for(const [a,o] of [['data-en',null],['data-en-ad','aria-label'],['data-en-yer','placeholder']])for(const e of document.querySelectorAll(`[${a}]`)){const k=a+(e.id||(e.id='m'+ILK.size));if(!ILK.has(k))ILK.set(k,o?e.getAttribute(o):e.textContent);const t=en?e.getAttribute(a):ILK.get(k);o?e.setAttribute(o,t):e.textContent=t}
 $('dil').textContent=en?'TR':'EN';$('dil').setAttribute('aria-label',en?'Türkçe':'English');$('dil').lang=en?'tr':'en';ciz()}
$('dil').onclick=()=>{en=!en;depo.koy('dil',en?'en':'tr');notKapat();dilCiz()};
/* aynı liste başka sekmede değişirse */
addEventListener('storage',e=>{if(e.key=='market-liste'){liste=temiz(depo.al('liste',[]));ciz()}});

const ustGoz=new IntersectionObserver(([e])=>$('form').classList.toggle('kay',!e.isIntersecting));ustGoz.observe($('ust'));
$('yeni').value=depo.al('taslak','')||'';$('reyonlar').open=!liste.length;dilCiz();
if('serviceWorker'in navigator&&location.protocol=='https:'&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
window.MARKET={ayir,bol,reyon,duz};
}
