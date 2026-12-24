{
const $=i=>document.getElementById(i),S=window.SOZLUK,C=window.CIZIM;
const depo={al(k,v){try{return JSON.parse(localStorage.getItem('market-'+k))??v}catch{return v}},koy(k,v){try{localStorage.setItem('market-'+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
/* "Süt", "sut" ve "SÜT" aynı sayılsın */
const duz=s=>String(s).replace(/[İI]/g,'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[’']/g,'').replace(/\s+/g,' ').trim();
let en=depo.al('dil','tr')=='en';
const y=(t,e)=>en?e:t,buyuk=s=>!s||/^[a-z]+[A-Z]/.test(s)?s:/^i(phone|pad|pod|mac)/i.test(s)?'i'+s[1].toUpperCase()+s.slice(2):s[0].toLocaleUpperCase(en||/^(iced?|icing|italian|instant|irish|imitation|ikea|ink)\b/.test(s)?'en':'tr')+s.slice(1);

/* sözlük */
const REY=S.REYON.map(r=>r[0]),reyAd=r=>S.REYON.find(x=>x[0]==r)[en?2:1];
const URUN={},TAM=new Map(),KOK=[];
for(const [B,g] of [[S.URUN,1],[S.EK,0]])for(const r in B)for(const u of B[r].split(';')){const [tr,e,p,n]=u.split('|'),k=duz(tr);URUN[k]={k,tr,en:e,p,r,raf:g||!!n};}
const tekil=s=>s.replace(/ookies$/,'ookie').replace(/ies$/,'y').replace(/(o|sh|ch|ss)es$/,'$1').replace(/([^s])s$/,'$1');
for(const u of Object.values(URUN)){TAM.set(u.k,[u,u.tr])}
for(const u of Object.values(URUN)){const e=duz(u.en);if(!TAM.has(e))TAM.set(e,[u,u.en]);for(const q of [tekil(e),e.replace(/s$/,'')])if(!TAM.has(q))TAM.set(q,[u,null])}
const tam=k=>{const t=TAM.get(k)||TAM.get(tekil(k));return t&&(TAM.has(k)?t:[t[0],null])};
for(const x of S.ES.split(';')){const [a,k]=x.split('=');if(!TAM.has(a))TAM.set(a,[URUN[k],null])}
for(const r in S.KOK)for(const k of S.KOK[r].split(' '))KOK.push([k.replace('=',''),r,k[0]=='=']);
for(const [k,[u]] of TAM)if(!k.includes(' ')){KOK.push([k,u.r,k.length<4,u]);
 /* ek alınca yumuşayan harf: börek → böreği, kitap → kitabı */
 const g=k.replace(/k$/,'g').replace(/t$/,'d').replace(/p$/,'b');if(g!=k&&k==u.k&&k.length>3)KOK.push([g,u.r,false,u])}
/* iki dilde ayrı şey olan kelimeler: Türkçe "pasta" ile "mayo", İngilizce makarna ile mayonezdir */
const IKI={pasta:'makarna',mayo:'mayonez'};
function ikiAnlam(){for(const k in IKI){const u=URUN[en?IKI[k]:k],q=KOK.find(q=>q[3]&&q[0]==k);TAM.set(k,[u,null]);q[1]=u.r;q[3]=u}BUL.clear()}
const COK=[...TAM].filter(([k])=>k.includes(' ')).sort((a,b)=>b[0].length-a[0].length);

/* kayıtlar */
let ogr=depo.al('reyon',{}),gecmis=depo.al('gecmis',{}),son=depo.al('son',[]),liste=temiz(depo.al('liste',[]));
function temiz(L){return(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.ad=='string'&&x.ad.trim()).map(x=>({id:String(x.id||kimlik()),ad:x.ad,m:typeof x.m=='string'?x.m:'',...(ikiYazi(x.mo)?{mo:x.mo}:{}),...(ikiYazi(x.no)?{no:x.no}:{}),...(Array.isArray(x.ham)&&x.ham.every(h=>Array.isArray(h)&&typeof h[0]=='string'&&h[1]>=0)?{ham:x.ham}:{}),r:URUN[x.s]&&!ogr[x.s]?URUN[x.s].r:REY.includes(x.r)?x.r:'diger',s:URUN[x.s]?x.s:tam(duz(x.ad))?.[0].k||'',d:x.d=='en'?'en':'tr',ok:!!x.ok}))}
function ikiYazi(a){return Array.isArray(a)&&a.length==2&&a.every(t=>typeof t=='string')}
function kimlik(){kimlik.n=(kimlik.n||0)+1;return Date.now().toString(36)+kimlik.n}
const kaydet=()=>depo.koy('liste',liste);
const anahtar=x=>x.s||duz(x.ad);
/* dil değişince bilinen ürünlerin adı da çevrilir; yazdığın dilde yazdığın gibi kalır */
/* tariften gelen miktarın iki dildeki hali saklanır: "2 kutu" ↔ "2 cans" */
const mAd=x=>x.mo&&x.mo.includes(x.m)?x.mo[en?1:0]:x.m;
/* tariften gelen alış notu: "kemiksiz", "398 ml, doğranmış" */
const nAd=x=>x.no?x.no[en?1:0]:'';
const adi=x=>URUN[x.s]&&(x.d=='en')!=en?URUN[x.s][en?'en':'tr']:x.ad;

/* adı bilinmeyen ürünün reyonu ve resmi, içindeki tanıdık kelimeden bulunur: "organik domates" */
const BUL=new Map(),bul=ad=>{const k=duz(ad);if(!BUL.has(k))BUL.set(k,ara(k));return BUL.get(k)};
const reyon=ad=>{const k=duz(ad),t=tam(k);return ogr[t?t[0].k:k]||bul(ad).r};
/* sözlükte olmayan, kendi yazdığın şeylerin yanında resim olmaz */
const resim=x=>(URUN[x.s]||bul(x.ad)).p||'',cizR=p=>p?C.resim(p):'';
function ara(k){
 const t=tam(k);if(t)return t[0];
 const w=k.split(/[^a-z0-9]+/).filter(Boolean),d=w.filter(x=>!/^(donuk|donmus|dondurulmus|frozen)$/.test(x));if(d.length<w.length)return{r:'donuk',p:d.length?ara(d.join(' ')).p:''};
 const c=COK.find(([p])=>(' '+k+' ').includes(' '+p+' '));if(c)return c[1][0];if(w.some(x=>/^(konserve|canned)$/.test(x)))return{r:'kuru',p:'konserve'};
 for(const x of w.reverse()){let b=null;for(const q of KOK)if((q[2]?x==q[0]:x.startsWith(q[0]))&&(!b||q[0].length>b[0].length||q[3]&&!b[3]&&q[0].length==b[0].length))b=q;if(b)return b[3]||{r:b[1],p:''}}
 return{r:'diger',p:''}}

/* Miktar yazmak şart değil. Yazılırsa: "2 süt", "süt x2", "1,5 kg domates", "yarım kilo kıyma", "12'li yumurta", "2 paket 500 gr makarna" */
const BIR='kilogram|kilo|kg|gram|gr|g|litre|litres|liters|liter|lt|l|ml|paket|adet|tane|kutu|şişe|sise|demet|dilim|kavanoz|poşet|poset|torba|düzine|duzine|karton|rulo|kova|kase|kasa|koli|file|çuval|cuval|teneke|tepsi|baş|bas|galon|l[iıuü]k?|bunches|packages|package|packs|pack|lbs|lb|oz|dozen|boxes|box|bottles|bottle|bags|bag|cans|can|jars|jar|bunch|rolls|loaves|loaf|heads?(?!\\s+(?:and|&))|gallon|pcs',
 SAY=`\\d+\\s*[x×*]\\s*\\d+(?:[.]\\d+)?(?=\\s*(?:${BIR})(?:\\s|\\.|$))|\\d+\\/\\d+|½|\\d+(?:[.]\\d+)?|yar[ıi]m(?!\\s+ya[ğg]l)|half(?!\\s+(?:fat|and))`;
const re=t=>new RegExp(t,'i'),ONDE=re(`^(${SAY})(?:\\s*[x×](?!x*l\\b|-)\\s*|\\s+|(?=(?:${BIR})\\s))(?:(${BIR})\\.?\\s+(?:of\\s+)?)?(.+)$`),SONDA=re(`^(.+?)\\s+(?:[x×]\\s*)?(${SAY})\\s*(${BIR})?\\.?$`),YALIN=re(`^(${SAY})(?:\\s*[x×](?!x*l\\b|-)\\s*|\\s+)(.+)$`);
/* "100 watt ampul", "43 numara bot", "60x60 kırlent", "2 kişilik çadır": sayı miktar değil, adın parçası */
const OLCU=/^(watt|w|volt|v|amper|cm|mm|metre|m|inch|inc|in|gb|tb|mb|numara|no|beden|yas|yasinda|year|size|kisilik|person|katli|yaprakli|sayfa|sayfalik|parca|rafli|gozlu|cekmeceli|vitesli|(kg|gr|g|l|lt|ml)l[iu]k|%)(\s|$)/,EBAT=re(`^\\d+\\s*[x×*]\\s*\\d+(?!\\d)(?!\\s*(?:${BIR})(?:\\s|\\.|$))`);
const SOZ={bir:1,iki:2,uc:3,dort:4,bes:5},SOZLE=re(`^(?:${BIR}|bu[çc]uk)\\s`);
const mik=(n,b)=>(n.replace(/yarim/i,'yarım').replace('.',en?'.':',')+(b?(/^l[iıuü]k?$/i.test(b)?"'":' ')+b:'')).toLowerCase();
function ayir(p){
 p=p.replace(/^(?:[\s•*–☐☑✓-]|\[[ xX]?\])+/,'').replace(/^\d+[.)]\s+/,'').replace(/\s+/g,' ').trim();
 if(!p||/:$/.test(p))return null;
 let a=/^(.+?)\s*\(((?:\d|½|yar[ıi]m|half)[^)]{0,40})\)$/i.exec(p),b;if(a)return{ad:a[1],m:a[2].replace(/(\d)\.(\d)/g,en?'$1.$2':'$1,$2')};
 p=p.replace(/[.!?]+$/,'');if(!p)return null;
 const ham={ad:p,m:''};if(TAM.has(duz(p))||EBAT.test(p))return ham;
 p=p.replace(/^(bir|iki|üç|uc|dört|dort|beş|bes)\s+(.+)$/i,(t,s,k)=>SOZLE.test(k)||TAM.has(duz(k))?SOZ[duz(s)]+' '+k:t).replace(/^(\d+) bu[çc]uk(?=\s)/i,'$1.5').replace(/(\d)\s?['’]?(l[iıuü]k?)(?=\s|$)/i,'$1 $2');
 a=YALIN.exec(p);if(a&&TAM.has(duz(a[2])))return{ad:a[2],m:mik(a[1])};
 a=ONDE.exec(p);if(a&&/^g$/i.test(a[2])&&+a[1]<10)return ham; /* 5g telefon */
 if(a&&(a[2]||!OLCU.test(duz(a[3])))){
  if(a[2]&&(b=ONDE.exec(a[3]))&&b[2])return{ad:b[3],m:mik(a[1],a[2])+' '+mik(b[1],b[2])};
  if((b=SONDA.exec(a[3]))&&b[3])return{ad:b[1],m:mik(a[1],a[2])+' x '+mik(b[2],b[3])};
  return{ad:a[3],m:mik(a[1],a[2])}}
 /* "süt 2" miktardır ama "iphone 15" değildir: sondaki yalın sayı yalnızca bilinen üründen sonra miktar sayılır */
 a=SONDA.exec(p);if(a&&!(/^g$/i.test(a[3])&&+a[2]<10)&&(a[3]||/[x×]\s*\d+$/i.test(p)||TAM.has(duz(a[1]).split(' ').pop())||TAM.has(duz(a[1])))){
  if(a[3]&&(b=SONDA.exec(a[1]))&&b[3])return{ad:b[1],m:mik(b[2],b[3])+' '+mik(a[2],a[3])};return{ad:a[1],m:mik(a[2],a[3])}}
 return ham}
/* Virgül ve satır her zaman böler. "ve" ile arka arkaya sayılar yalnızca her parça bilinen ürünse böler:
   "elma ve armut", "2 ekmek 1 süt" ayrılır; "mavi ve beyaz kalem" tek kalır */
const bilinen=s=>{const p=ayir(s);return!!p&&(TAM.has(duz(p.ad))||!!bul(p.ad).p&&p.ad.trim().split(/\s+/).length<3)};
const YALNIZ=re(`^(?:${BIR}|in|numara|beden|size|%.*)$`),bilinenTam=s=>{const p=ayir(s);return!!p&&!!tam(duz(p.ad))};
const boluk=(s,P)=>P.length>1&&P.every(bilinen)?P:[s];
const vele=s=>{if(TAM.has(duz(s)))return[s];const P=s.split(/\s+and\s+/i);return P.length>1?P.every(bilinenTam)?P:[s]:boluk(s,s.split(/\s+(?:ve|\+)\s+/i))};
const sayili=s=>{const P=s.trim().split(/\s+(?=\d+(?:[.]\d+)?\s+\S)/);return P.every(x=>{const m=/^\d+(?:[.]\d+)?\s+(.+)$/.exec(x);return m&&!YALNIZ.test(m[1])})?boluk(s,P):[s]};
const bol=t=>(/^Grocery list:/.test(t)?t.replace(/^(• )Pasta(?= |$)/gm,'$1Makarna'):t).replace(/^(\s*•.*?) · .*$/gm,'$1').replace(/(\d),(\d)/g,'$1.$2').replace(/(\p{L}{3})\.\s+(?=\p{L})/gu,'$1,').split(/[\n,;·]+/).flatMap(vele).flatMap(sayili);
function urunYap({ad,m}){const t=tam(duz(ad));return{id:kimlik(),ad:(t&&t[1]?duz(t[0].en)==t[0].k?t[0][en?'en':'tr']:t[1]:buyuk(ad)).slice(0,120),m:m||'',r:reyon(ad),s:t?t[0].k:'',d:en?'en':'tr',ok:false}}
/* listede varsa ikinciyi açmaz: miktarı günceller, alınmışsa geri koyar */
function koy(p){const x=urunYap(p),v=liste.find(q=>anahtar(q)==anahtar(x));if(!v){liste.push(x);return[x,1]}
 const de=v.ok||(x.m&&x.m!=mAd(v));v.ok=false;if(x.m){v.m=x.m;delete v.mo}return[v,de?2:0]}
/* tariften ekleme: listede olanın miktarına eklenir ("2" + "3" = "5", "1 kg" + "500 g" = "1,5 kg") */
const AYNI={kilo:'kg',kilogram:'kg',gr:'g',gram:'g',lt:'l',litre:'l',liter:'l',litres:'l',liters:'l',adet:'',tane:'',pcs:''},COGUL={can:'cans',bunch:'bunches',pack:'packs',package:'packages',box:'boxes',bottle:'bottles',jar:'jars',bag:'bags',loaf:'loaves',head:'heads',roll:'rolls',slice:'slices',clove:'cloves'},TEKIL=Object.fromEntries(Object.entries(COGUL).map(([a,b])=>[b,a]));
const cogul=(n,b)=>{const t=TEKIL[b]||b;return n>1&&COGUL[t]||t};
const olcu=t=>{const a=/^(\d+)\/(\d+)\s*(\D*)$|^(½|yar[ıi]m|half|\d+(?:[.,]\d+)?)\s*(\D*)$/i.exec(t.trim());if(!a)return null;const n=a[1]?a[1]/a[2]:/^\d/.test(a[4])?parseFloat(a[4].replace(',','.')):.5,h=(a[3]??a[5]).trim().toLowerCase(),b=AYNI[h]??TEKIL[h]??h;return b=='kg'?[n*1000,'g']:b=='l'?[n*1000,'ml']:[n,b]};
const yazMik=(n,b,e)=>{const k=n>=1000&&(b=='g'||b=='ml');return String(Math.round((k?n/1000:n)*100)/100).replace('.',e?'.':',')+(b?' '+(k?b=='g'?'kg':'L':e?cogul(n,b):b):'')};
function birlestir(a,b,e){if(!a||!b)return a||b;const P=a.split(' + ');for(const t of b.split(' + ')){const u=olcu(t),i=u?P.findIndex(p=>{const q=olcu(p);return q&&q[1]==u[1]}):-1;if(i<0)P.push(t);else P[i]=yazMik(olcu(P[i])[0]+u[0],u[1],e)}return P.join(' + ')}
/* elle yazılmış miktar da iki dilde saklanır: "2 demet" ↔ "2 bunches" */
const CEV=[['demet','bunch'],['kutu','can'],['paket','pack'],['kavanoz','jar'],['şişe','bottle'],['baş','head']];
const cevir=(m,i)=>{const o=olcu(m),c=o&&CEV.find(c=>c.includes(o[1]));return c&&!/^1\//.test(m)?yazMik(o[0],c[i],i==1):m};
function tariften(L){const Y=[],E=[];for(const p of L){const u=URUN[p.k],x=u?{id:kimlik(),ad:u[en?'en':'tr'],m:'',r:ogr[p.k]||u.r,s:p.k,d:en?'en':'tr',ok:false}:urunYap({ad:p.ad,m:''}),v=liste.find(q=>anahtar(q)==anahtar(x));
  if(!v){x.mo=p.mo;x.m=p.mo[en?1:0];if(p.no)x.no=p.no;if(p.ham)x.ham=p.ham;liste.push(x);Y.push(x.id);continue}
  E.push([v.id,v.m,v.mo,v.ok,v.no,v.ham]);const hs=!v.ok&&v.ham&&p.ham&&v.mo?.includes(v.m)&&new Map(v.ham);if(hs)for(const [b,q] of p.ham)hs.set(b,(hs.get(b)||0)+q);const eskiNo=v.ok?null:v.no;if(p.no&&eskiNo)v.no=[0,1].map(i=>[...new Set([...eskiNo[i].split('; '),...p.no[i].split('; ')])].join('; '));else if(p.no||eskiNo)v.no=p.no||eskiNo;else delete v.no;const o=v.ok?['','']:v.mo&&v.mo.includes(v.m)?v.mo:[cevir(v.m,0),cevir(v.m,1)];v.mo=[birlestir(o[0],p.mo[0],false),birlestir(o[1],p.mo[1],true)];if(hs){v.mo=[false,true].map(e=>window.YEMEK.marketMik(hs,p.k,e));v.ham=[...hs]}else if(v.ok&&p.ham)v.ham=p.ham;else delete v.ham;v.m=v.mo[en?1:0];v.ok=false}
 /* geri alırken, arada miktarını senin değiştirdiğin satırlara dokunulmaz */
 const I=[...Y,...E.map(e=>e[0])],yazdim=new Map(I.map(i=>[i,liste.find(q=>q.id==i).m])),ayni=v=>v.m==yazdim.get(v.id);
 kaydet();ciz();return{id:I,geri(){liste=liste.filter(x=>!(Y.includes(x.id)&&ayni(x)));for(const [i,m,mo,ok,no,ham] of E){const v=liste.find(q=>q.id==i);if(v&&ayni(v)){v.m=m;v.ok=v.ok||ok;if(mo)v.mo=mo;else delete v.mo;if(no)v.no=no;else delete v.no;if(ham)v.ham=ham;else delete v.ham}}kaydet();ciz()}}}
function ekle(P){P=P.filter(Boolean);if(!P.length)return;const o=P.map(koy);kaydet();ciz();
 const ayni=o.filter(q=>!q[1]);if(ayni.length)not(ayni.length==1?y(`${adi(ayni[0][0])} zaten listede.`,`${adi(ayni[0][0])} is already on the list.`):y(`${ayni.length} şey zaten listedeydi.`,`${ayni.length} items were already on the list.`));
 for(const [x] of o)parla(x.id);const e=document.querySelector(`[data-id="${o[o.length-1][0].id}"]`);if(e){/* telefonda klavye açıkken görünen yer daralır */
  const b=e.getBoundingClientRect(),f=$('form').offsetHeight,u=$('form').getBoundingClientRect().bottom,a=(window.visualViewport?.height||innerHeight)-90;if(b.top<u||b.bottom>a)scrollBy({top:b.top-f-Math.max(0,(a-f-b.height)/2),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
const parla=i=>document.querySelector(`[data-id="${i}"]`)?.classList.add('yanip');

/* bildirim ve geri alma */
let notT;
function not(m,geri){clearTimeout(notT);const n=$('not');n.innerHTML=`<span>${esc(m)}</span>`+(geri?`<button type="button">${y('Geri al','Undo')}</button>`:'');if(geri)n.querySelector('button').onclick=()=>{notKapat();geri()};notT=setTimeout(notKapat,geri?9000:3500)}
function notKapat(){clearTimeout(notT);$('not').textContent=''}
const kopya=()=>{const e=JSON.stringify([liste,gecmis,son]);return()=>{const L=liste,ayni=(a,b)=>a.id==b.id||anahtar(a)==anahtar(b);[liste,gecmis,son]=JSON.parse(e);liste=[...new Set([...liste.map(x=>L.find(q=>ayni(q,x))||x),...L])];kaydet();depo.koy('gecmis',gecmis);depo.koy('son',son);ciz()}};

/* çizim */
const KALEM='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.200" fill="currentColor"/><circle cx="12" cy="12" r="2.200" fill="currentColor"/><circle cx="19" cy="12" r="2.200" fill="currentColor"/></svg>';
const satir=x=>`<li class="sat" data-id="${esc(x.id)}"><label><input type="checkbox" id="c-${esc(x.id)}"${x.ok?' checked':''}>${cizR(resim(x))}<span>${esc(adi(x))}${nAd(x)?`<small>${esc(nAd(x))}</small>`:''}</span></label><button type="button" class="duz" aria-label="${esc(y(`${adi(x)}${x.m?', '+mAd(x):''}, düzenle`,`Edit ${adi(x)}${x.m?', '+mAd(x):''}`))}">${x.m?`<span class="etk">${esc(mAd(x))}</span>`:KALEM}</button></li>`;
const cip=(u,b)=>`<button type="button" class="cip${resim({ad:u})?'':' yok'}" data-ad="${esc(u)}"${b==null?'':` aria-pressed="${b}"`}>${cizR(resim({ad:u}))}<span>${esc(u)}</span></button>`;
function ciz(){
 const kal=liste.filter(x=>!x.ok),al=liste.filter(x=>x.ok);
 $('kalan').innerHTML=kal.length?`<span class="sayi">${kal.length}</span>${y('şey kaldı',kal.length==1?'thing left':'things left')}`:al.length?`<span class="sayi soz">${y('Hepsi tamam','All done')}</span>${y(`${al.length} şey sepette`,`${al.length} in the basket`)}`:`<span class="sayi soz">${y('Listen boş','Nothing yet')}</span>${y('Ne lazım, aşağıya yaz.','Type what you need below.')}`;
 $('liste').innerHTML=REY.map(r=>{const L=kal.filter(x=>x.r==r);return L.length?`<section class="bol"><h2>${esc(reyAd(r))}</h2><ul>${L.map(satir).join('')}</ul></section>`:''}).join('')+(al.length?`<section class="bol sepette"><h2>${y('Sepette','In the basket')}</h2><ul>${al.map(satir).join('')}</ul></section>`:'');
 $('araclar').innerHTML=liste.length?(kal.length?`<button type="button" class="ara" id="gonder">${y('Listeyi gönder','Send the list')}</button>`:'')+`<button type="button" class="ara" id="sil">${y('Hepsini sil','Clear everything')}</button>`:son.length?`<button type="button" class="ara" id="gecen">${y(`Geçen seferki listeyi ekle (${son.length})`,`Add last time’s list (${son.length})`)}</button>`:'';
 $('nSay').textContent=kal.length||'';sepetCiz();oneri();raf()}
function sepetCiz(){const al=liste.filter(x=>x.ok),kal=liste.length-al.length;C.sepet(al.map(x=>{const p=resim(x)||'kese:dba768';return[x.id+p,p]}));const b=$('bitti');b.hidden=!al.length;b.classList.toggle('hepsi',!!al.length&&!kal);b.textContent=y('Alışveriş bitti, sıfırla','Done shopping, clear')}
let acikReyon='';
function raf(){const v=new Set(liste.map(anahtar));$('raf').innerHTML=S.REYON.map(([r,,,p])=>`<button type="button" class="reyon" data-r="${r}" aria-expanded="${r==acikReyon}">${C.resim(p)}<span>${esc(reyAd(r))}</span></button>`+(r==acikReyon?`<div class="raf">${Object.values(URUN).filter(u=>u.r==r&&(u.raf||v.has(u.k))).map(u=>cip(u[en?'en':'tr'],v.has(u.k))).join('')}</div>`:'')).join('')}

/* öneriler: yazarken eşleşenler, boşken sık alınanlar */
const HAZIR=['sut','ekmek','yumurta','domates','muz','peynir','yogurt','makarna','tavuk','kahve','tuvalet kagidi','sogan'];
const sonParca=()=>{const t=$('yeni').value.replace(/(\d),(\d)/g,'$1.$2'),a=/^([\s\S]*[,;])?([^,;]*)$/.exec(t),b=/^(.*)\s(?:ve|and|\+)\s(.*)$/i.exec(a[2]);return b&&bol(b[1]).every(bilinen)?[(a[1]||'')+b[1],b[2].trim()]:[a[1]||'',a[2].trim()]};
const gAd=g=>adi(g);
function oneri(){
 const v=new Set(liste.map(anahtar)),q=sonParca()[1],p=q&&ayir(q),k=p?duz(p.ad):'';let L=[];
 const G=Object.entries(gecmis).filter(([i])=>k||!v.has(i)).sort((a,b)=>b[1].n-a[1].n||b[1].son-a[1].son);
 if(k){const uy=s=>{s=duz(s);return s.startsWith(k)?2:(' '+s).includes(' '+k)?1:0},E=[];
  for(const [i,g] of G){const n=uy(gAd(g));if(n)E.push([i,gAd(g),n+2])}
  for(const u of Object.values(URUN)){if(E.some(e=>e[0]==u.k))continue;const a=u[en?'en':'tr'],b=u[en?'tr':'en'],n=uy(a),m=uy(b);const ad=n?a:b;if((n||m)&&!E.some(e=>e[1]==ad))E.push([u.k,ad,n||m-.5])}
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
/* düğmeye basınca klavye kapanmasın, peş peşe eklenebilsin */
$('form').onmousedown=e=>{if(e.target!=$('yeni'))e.preventDefault()};
$('oneri').onclick=e=>{const b=e.target.closest('.cip');if(!b)return;const [once,q]=sonParca(),p=q&&ayir(q),yaz=document.activeElement==$('yeni');$('yeni').value='';depo.koy('taslak','');ekle([...bol(once).map(ayir),{ad:b.dataset.ad,m:p?p.m:''}]);if(yaz)$('yeni').focus({preventScroll:true})};
$('raf').onclick=e=>{const g=e.target.closest('.reyon');if(g){const r=g.dataset.r,yer=g.getBoundingClientRect().top;acikReyon=acikReyon==r?'':r;raf();const n=$('raf').querySelector(`[data-r="${r}"]`);scrollBy(0,n.getBoundingClientRect().top-yer);n.focus({preventScroll:true});return}
 const b=e.target.closest('.cip');if(!b)return;const x=urunYap({ad:b.dataset.ad}),i=liste.findIndex(q=>anahtar(q)==anahtar(x)),yer=b.getBoundingClientRect().top,ad=b.dataset.ad;if(i<0)liste.push(x);else liste.splice(i,1);kaydet();ciz();
 /* üstteki liste uzayınca parmağının altındaki düğme kaymasın */
 const n=[...$('raf').querySelectorAll('.cip')].find(c=>c.dataset.ad==ad);scrollBy(0,n.getBoundingClientRect().top-yer);n.focus({preventScroll:true})};
/* alınan ürün biraz sonra sepete iner; parmak ekrandayken liste oynamaz, oynadıktan hemen sonraki dokunuş da yanlış satıra gitmesin diye sayılmaz */
let cizT=0,oynadi=-1e4,cikti=-1e4;
const tasi=()=>{clearTimeout(cizT);cizT=0;const f=document.activeElement?.id,s=scrollY;ciz();scrollTo(0,s);oynadi=performance.now();if(f?.startsWith('c-'))$(f)?.focus({preventScroll:true})};
$('liste').addEventListener('pointerdown',()=>{if(cizT){clearTimeout(cizT);cizT=setTimeout(tasi,1500)}});
$('liste').addEventListener('click',e=>{if(performance.now()-oynadi<350&&e.target.closest('label')){e.preventDefault();e.stopPropagation()}},true);
$('liste').onchange=e=>{const l=e.target.closest('.sat'),x=l&&liste.find(q=>q.id==l.dataset.id);if(!x)return;x.ok=e.target.checked;if($('bitti').hidden)cikti=performance.now();kaydet();sepetCiz();
 /* yanlış dokunduysan düzeltecek kadar bekler, sonra yerine taşır */
 clearTimeout(cizT);cizT=setTimeout(tasi,1500)};
/* kutu odaklanınca tarayıcı sayfayı kaydırıyor; odaklamadan işaretle */
$('liste').onclick=e=>{const b=e.target.closest('.duz');if(b)return ac(b.closest('.sat').dataset.id);const l=e.target.closest('label');if(l&&e.target!=l.control){e.preventDefault();l.control.click()}};
$('bitti').onclick=()=>{if(performance.now()-cikti<800)return; /* düğme az önce parmağının altında belirdi */clearTimeout(cizT);cizT=0;const g=kopya(),al=liste.filter(x=>x.ok),kal=liste.filter(x=>!x.ok);if(!al.length)return;
 for(const x of al){const k=anahtar(x),o=gecmis[k];gecmis[k]={ad:x.ad,s:x.s,d:x.d,n:(o?.n||0)+1,son:Date.now()}}
 son=al.map(x=>({...x,ok:false}));liste=kal;kaydet();depo.koy('gecmis',gecmis);depo.koy('son',son);C.git();ciz();scrollTo(0,0);
 not(kal.length?y(`Aldıkların silindi. Almadığın ${kal.length} şey listede kaldı.`,`Cleared. ${kal.length} you didn’t get ${kal.length==1?'is':'are'} still on the list.`):y('Liste sıfırlandı.','List cleared.'),g)};
$('araclar').onclick=e=>{const i=e.target.closest('button')?.id;
 if(i=='sil'){const g=kopya();liste=[];kaydet();ciz();scrollTo(0,0);not(y('Bütün liste silindi.','The whole list is cleared.'),g)}
 else if(i=='gecen'){const Y=temiz(son).filter(x=>!liste.some(q=>anahtar(q)==anahtar(x))).map(x=>({...x,id:kimlik(),ok:false}));liste.push(...Y);kaydet();ciz();not(y('Geçen seferki liste eklendi.','Last time’s list is added.'),()=>{liste=liste.filter(x=>!Y.some(q=>q.id==x.id));kaydet();ciz()})}
 else if(i=='gonder')gonder()};
async function gonder(){
 const m=y('Market listesi','Grocery list')+':\n'+REY.flatMap(r=>liste.filter(x=>!x.ok&&x.r==r)).map(x=>`• ${adi(x)}${x.m?` (${mAd(x)})`:''}${nAd(x)?` · ${nAd(x)}`:''}`).join('\n');
 if(navigator.share)try{await navigator.share({text:m});return}catch(e){if(e.name=='AbortError')return}
 try{try{await navigator.clipboard.writeText(m)}catch{const a=document.createElement('textarea');a.value=m;a.style='position:fixed;top:0;opacity:0';document.body.append(a);a.select();const o=document.execCommand('copy');a.remove();if(!o)throw 0}not(y('Liste kopyalandı. Mesaja yapıştırabilirsin.','List copied. Paste it into a message.'))}catch{not(y('Liste kopyalanamadı.','Couldn’t copy the list.'))}}

/* düzenleme */
let acik;
function ac(i){const x=liste.find(q=>q.id==i);if(!x)return;if(cizT)tasi();acik=i;$('dAd').value=adi(x);$('dMik').value=mAd(x);$('dRey').innerHTML=REY.map(r=>`<option value="${r}"${r==x.r?' selected':''}>${esc(reyAd(r))}</option>`).join('');$('duzen').showModal();$('dBas').tabIndex=-1;$('dBas').focus()}
const adim=n=>{const a=/^\s*(\d+(?:[.,]\d+)?)\s*(.*)$/.exec($('dMik').value);if(!a){$('dMik').value=n>0?($('dMik').value.trim()?$('dMik').value:'2'):'';return}
 const st=/^(g|gr|gram|ml)$/i.test(a[2])?100:1,v=Math.round((parseFloat(a[1].replace(',','.'))+n*st)*100)/100;$('dMik').value=v>0?String(v).replace('.',en?'.':',')+(a[2]?' '+(en?cogul(v,a[2]):a[2]):''):''};
$('dArti').onclick=()=>adim(1);$('dEksi').onclick=()=>adim(-1);
$('dForm').onsubmit=e=>{e.preventDefault();const x=liste.find(q=>q.id==acik),ad=$('dAd').value.trim();if(x&&ad){
 if(ad!=adi(x)){const u=urunYap({ad});x.ad=u.ad;x.s=u.s;x.d=u.d;delete x.no;liste=liste.filter(q=>q==x||anahtar(q)!=anahtar(x));if($('dRey').value==x.r)$('dRey').value=u.r}
 const r=$('dRey').value;if(r!=reyon(x.ad)){ogr[anahtar(x)]=r;depo.koy('reyon',ogr)}const mk=$('dMik').value.trim();x.r=r;if(mk!=mAd(x)){x.m=mk;delete x.mo;delete x.ham}kaydet()}$('duzen').close();ciz();parla(acik)};
$('dSil').onclick=()=>{const x=liste.find(q=>q.id==acik),g=kopya();liste=liste.filter(q=>q.id!=acik);kaydet();$('duzen').close();ciz();if(x)not(y(`${adi(x)} listeden çıktı.`,`${adi(x)} removed.`),g)};
$('dKapat').onclick=()=>$('duzen').close();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target==d&&d.id!='kendi'&&e.detail&&(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right))d.close()});
$('duzen').onclose=()=>{const i=acik;document.querySelector(`[data-id="${i}"] .duz`)?.focus({preventScroll:true})};

/* dil */
const ILK=new Map();
function dilCiz(){ikiAnlam();document.documentElement.lang=en?'en':'tr';
 for(const [a,o] of [['data-en',null],['data-en-ad','aria-label'],['data-en-yer','placeholder']])for(const e of document.querySelectorAll(`[${a}]`)){const k=a+(e.id||(e.id='m'+ILK.size));if(!ILK.has(k))ILK.set(k,o?e.getAttribute(o):e.textContent);const t=en?e.getAttribute(a):ILK.get(k);o?e.setAttribute(o,t):e.textContent=t}
 $('dil').textContent=en?'TR':'EN';$('dil').setAttribute('aria-label',en?'Türkçe':'English');$('dil').lang=en?'tr':'en';baslik();ciz();dispatchEvent(new Event('market-dil'))}
$('dil').onclick=()=>{en=!en;depo.koy('dil',en?'en':'tr');notKapat();dilCiz()};
/* aynı liste başka sekmede değişirse */
addEventListener('storage',e=>{if(/^market-(liste|reyon|gecmis|son)$/.test(e.key)){ogr=depo.al('reyon',{});gecmis=depo.al('gecmis',{});son=depo.al('son',[]);liste=temiz(depo.al('liste',[]));ciz()}});

/* bildirim telefonun klavyesinin arkasında kalmasın */
const V=window.visualViewport;if(V)V.onresize=V.onscroll=()=>document.documentElement.style.setProperty('--klavye',(V.scale>1.01?0:Math.max(0,document.documentElement.clientHeight-V.height-V.offsetTop))+'px');
const ustGoz=new IntersectionObserver(([e])=>$('form').classList.toggle('kay',!e.isIntersecting));ustGoz.observe($('ust'));

/* iki bölüm: liste ve tarifler. Telefonun geri hareketi de çalışsın diye adresin sonunda durur */
const GEZ=$('gez'),YER={liste:0,tarif:0};let g='liste';
function baslik(){document.title=g=='liste'?y('Market listesi','Grocery list'):y('Tarifler','Recipes')}
function gorunum(n){if(cizT)tasi();YER[g]=scrollY;g=n;document.body.dataset.g=n;for(const b of GEZ.children)b.setAttribute('aria-current',b.dataset.g==n?'page':'false');baslik();notKapat();dispatchEvent(new CustomEvent('market-gorunum',{detail:n}));scrollTo(0,YER[n])}
const git=n=>{if(n==g)return scrollTo({top:0,behavior:'smooth'});if(n=='tarif')history.pushState(null,'','#tarifler');else history.pushState(null,'',location.pathname+location.search);gorunum(n)};
const adres=()=>location.hash=='#tarifler'?'tarif':'liste';
GEZ.onclick=e=>{const b=e.target.closest('button');if(b)git(b.dataset.g)};
/* geri hareketi önce açık sayfayı, sonra mutfak süzgecini kapatır; bölüm ancak ondan sonra değişir */
history.scrollRestoration='manual';
addEventListener('popstate',()=>{const D=[...document.querySelectorAll('dialog[open]')],kal=()=>history.pushState(null,'',g=='tarif'?'#tarifler':location.pathname+location.search);
 if(D.length){D.pop().close();return kal()}if(adres()==g)return;if(g=='tarif'&&window.YEMEK?.geri())return kal();gorunum(adres())});
/* çift dokunuşun ikincisi, parmağın altında yeni beliren düğmeye gitmesin. Aynı düğmeye art arda basmak serbest */
const dugmeAdi=e=>{const b=e.target.closest?.('button,label,a,summary')||e.target;return[b.tagName,b.id,b.className,JSON.stringify(b.dataset),b.control?.id||b.control?.dataset.k,b.closest?.('[data-t],[data-id]')?.getAttribute('data-t')].join('|')};
let dok=null;addEventListener('click',e=>{if(!e.detail)return;const a=dugmeAdi(e),n=e.timeStamp;/* işlendiği değil, dokunulduğu an: telefon takılırsa ayrı dokunuşlar çift sayılmasın */if(dok&&n-dok.n<450&&Math.hypot(e.clientX-dok.x,e.clientY-dok.y)<24&&a.replace(/ ?(secili|yanip)/g,'')!=dok.a&&(e.target.tagName!='INPUT'||e.target.type=='checkbox')){e.preventDefault();e.stopImmediatePropagation();return}/* boşa giden dokunuş sonrakini engellemesin */dok=e.target.tagName=='DIALOG'||e.target.closest?.('button,label,a,summary,input,select,textarea')?{n,a:a.replace(/ ?(secili|yanip)/g,''),x:e.clientX,y:e.clientY}:null},true);
$('yeni').value=depo.al('taslak','')||'';$('reyonlar').open=!liste.length;
window.MARKET={ayir,bol,reyon,duz,depo,y,esc,URUN,tam,resim,cizR,not,notKapat,tariften,git,parla,kimlik,birlestir,yazMik,cogul,bolum:()=>g,en:()=>en,listede:k=>liste.find(x=>!x.ok&&anahtar(x)==k),mAd};
dilCiz();if(adres()!=g)gorunum(adres());
if('serviceWorker'in navigator&&location.protocol=='https:'&&self===top){const W=navigator.serviceWorker;let dokundu=false;addEventListener('pointerdown',()=>dokundu=true,{once:true});
 /* yeni sürüm inince, henüz bir şeye dokunmadıysan hemen ona geçer */
 if(!W.controller)W.addEventListener('controllerchange',()=>{/* ilk açılışta görülen fotoğraflar da internetsiz için saklansın */for(const i of document.querySelectorAll('img.foto'))if(i.complete&&i.naturalWidth)fetch(i.src).catch(()=>{})},{once:true});
 else W.addEventListener('controllerchange',()=>{if(!dokundu&&performance.now()<20000&&!$('yeni').value&&!document.querySelector('dialog[open]'))location.reload()});
 W.register('sw.js',{updateViaCache:'none'}).catch(()=>{})}
}
