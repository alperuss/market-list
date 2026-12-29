/* Tarifler: yemekleri seç, malzemeleri birleşsin, eksikleri listeye eklensin.
   Tarif verisi tarifler.js'tedir ve ilk gerektiğinde yüklenir. */
/* güncelleme sırasında eski sürümün dosyasıyla yan yana gelirse bekler, sonraki açılışta düzelir */
if(window.MARKET?.tariften){
const M=window.MARKET,{y,esc,depo,duz,URUN,not,notKapat,cizR}=M,$=i=>document.getElementById(i),d=()=>M.en()?1:0;
let T=null,HEP=[];/* id → tarif */
const TUR=[['corba','Çorbalar','Soups'],['ana','Ana yemekler','Main dishes'],['sebze','Sebze yemekleri','Vegetable dishes'],['pilav','Pilav ve pirinç','Rice and grains'],['makarna','Makarna ve erişte','Pasta and noodles'],['hamur','Hamur işleri','Pastry, pizza and bread'],['kahvalti','Yumurta ve kahvaltı','Eggs and breakfast'],['salata','Salata ve meze','Salads and starters'],['tatli','Tatlılar','Desserts'],['benim','Benim tariflerim','My recipes']];

/* kayıtlar. plan: seçtiğin yemekler; e: malzemeleri listeye eklendi */
const dizi=v=>Array.isArray(v)?v:[],kis=n=>Math.min(30,Math.max(1,Math.round(+n)||4));
const oku=()=>{plan=dizi(depo.al('plan',[])).filter(p=>p&&typeof p.id=='string').map(p=>({id:p.id,k:kis(p.k),e:!!p.e}));evde=new Set(dizi(depo.al('evde',[])).filter(k=>typeof k=='string'));benim=dizi(depo.al('tarif',[])).filter(t=>t&&typeof t.id=='string'&&typeof t.ad=='string'&&typeof t.m=='string').map(t=>({id:t.id,ad:t.ad,k:kis(t.k),m:t.m,a:typeof t.a=='string'?t.a:''}))};
let plan,evde,benim;oku();
const yazPlan=()=>depo.koy('plan',plan);

/* ölçüler: ekranda görünen ad ile listeye yazılacak ad ayrı */
const BIRIM={adet:['',''],g:['g','g'],ml:['ml','ml'],yk:['yemek kaşığı','tbsp'],tk:['tatlı kaşığı','tsp'],sb:['su bardağı','cup','cups'],dis:['diş','clove','cloves'],demet:['demet','bunch','bunches'],dal:['dal','sprig','sprigs'],dilim:['dilim','slice','slices'],kutu:['kutu','can','cans'],paket:['paket','pack','packs'],tutam:['tutam','pinch','pinches'],avuc:['avuç','handful','handfuls'],yaprak:['yaprak','leaf','leaves'],tabaka:['yaprak','sheet','sheets'],cm:['cm','cm'],
 /* yalnızca kendi yazdığın tariflerde */ck:['çay kaşığı','small tsp'],ka:['kaşık','spoon','spoons'],cb:['çay bardağı','tea glass','tea glasses'],kf:['kahve fincanı','coffee cup','coffee cups'],kase:['kâse','bowl','bowls'],bas:['baş','head','heads'],kavanoz:['kavanoz','jar','jars'],sise:['şişe','bottle','bottles']};
const birAd=(b,q,e)=>{const B=BIRIM[b];return!B?b:!e?B[0]:q>1&&B[2]||B[1]};
const KES=[[0,''],[.25,'¼'],[.333,'⅓'],[.5,'½'],[.667,'⅔'],[.75,'¾'],[1,'']];
function sayi(q,b,e){
 if(b=='g'||b=='ml')return M.yazMik(q<20?Math.max(1,Math.round(q)):Math.round(q/5)*5,b,e);
 let t=Math.floor(q),k=q-t,s=KES.reduce((a,c)=>Math.abs(c[0]-k)<Math.abs(a[0]-k)?c:a);if(s[0]==1){t++;s=KES[0]}if(!t&&!s[1])s=KES[1];if(q>=10&&b!='adet'||q>=20){t=Math.round(q);s=KES[0]}
 return(t?t:'')+s[1]}
/* çoğul, ekranda yazan sayıya göre: "1 cup", "1½ cups" */
const olcuYaz=(q,b,e)=>{if(!q)return'';const s=sayi(q,b,e);if(b=='g'||b=='ml')return s;const a=birAd(b,/^(1|[¼⅓½⅔¾])$/.test(s)?1:2,e);return s+(a?' '+a:'')};
/* markette sayıyla alınanlar yazılır; kaşık, diş, tutam yazılmaz: kavanozu, başı alırsın */
const SIVI=/^(sut|krema|ayran|.*(sut|krema|suyu|sarap))( \(.*\))?$/;
/* bardakla ölçülen kuru şeylerin ağırlığı (1 su bardağı, g); demetle satılanların bir demetteki sayısı; taneyle yazılınca yanıltanlar */
const AGIR={yogurt:250,'suzme yogurt':250,ceviz:110,findik:130,badem:140,'cam fistigi':130,'antep fistigi':120,pirinc:200,'basmati pirinc':190,'yasemin pirinci':190,'susi pirinci':200,'yapiskan pirinc':200,'risotto pirinci':200,'kirmizi mercimek':190,'yesil mercimek':190,nohut:190,'kuru fasulye':190,barbunya:190,bulgur:180,'ince bulgur':170,irmik:170,kuskus:180,'arpa sehriye':170,'tel sehriye':100,panko:60,'galeta unu':110,'graham kirintisi':100,un:125,seker:200,'esmer seker':200,'pudra sekeri':120,'misir unu':150,'pirinc unu':150,'asurelik bugday':190,kakao:90,tarhana:130,tereyagi:225,'donuk bezelye':150,fistik:145,'kuru uzum':160,'hindistan cevizi rendesi':80,nisasta:125},
 DEMET={'taze sogan':7,'kereviz sapi':8,turp:8},TANESIZ=new Set('karanfil,kakule,yildiz anason,ancuez,zeytin,findik,badem,ceviz,kuru aci biber,tursu,defne yapragi,kahve,kapari'.split(',')),YAG=/^(sivi yag|zeytinyagi)$/;
const yagMl=say=>(say.get('ml')||0)+(say.get('sb')||0)*250+(say.get('yk')||0)*15;
/* aynı ürünün kaşığı, bardağı ve gramı tek ölçüde toplanır: "75 g + 13 yemek kaşığı tereyağı" 250 g'dır */
const KASIK={sb:250,yk:15,tk:5},TEKG={'cedar peyniri/dilim':20,'domuz pastirmasi/dilim':20,'fasulye filizi/avuc':50,'ceri domates/adet':12};
function tekOlcu(say,k){const A=AGIR[k],h=A||say.has('g')?'g':SIVI.test(k)?'ml':'';if(!h||say.size<2&&!say.has('yk'))return say;let t=0;const o=new Map();
 for(const [b,q] of say){const w=b==h?1:TEKG[k+'/'+b]||(h=='ml'?1:A/250)*KASIK[b]||0;if(w)t+=q*w;else o.set(b,q)}if(t>=100||say.has(h))o.set(h,t);return o}
function marketMik(say,k,e){if(!YAG.test(k))say=tekOlcu(say,k);const o=[];if(YAG.test(k)){const q=yagMl(say);return q>=500?M.yazMik(Math.ceil(q/250-.05)*250,'ml',e):''}for(const [b,q] of say){if(!q||TANESIZ.has(k)&&(b=='adet'||b=='ml'))continue;
  if(b=='adet'&&DEMET[k]){const n=Math.max(1,Math.ceil(q/DEMET[k]-.15));o.push(n+' '+birAd('demet',n,e))}else if(b=='sb'&&AGIR[k]){if(q>=1)o.push(M.yazMik(Math.ceil(q*AGIR[k]/50-.2)*50,'g',e))}else if(b=='adet')o.push(String(Math.max(1,Math.ceil(q-.05))));else if(b=='g'){if(q>50)o.push(M.yazMik(Math.ceil(q/50-.01)*50,'g',e))}else if(b=='ml'||b=='sb'&&SIVI.test(k)){if((b=='sb'?q*250:q)>=100)o.push(M.yazMik(Math.ceil((b=='sb'?q*250:q)/50-.01)*50,'ml',e))}
  else if(b=='dis'){if(q>=12){const n=Math.ceil(q/10-.2);o.push(n+' '+birAd('bas',n,e))}}else if(/^(demet|kutu|paket|bas|kavanoz|sise|dilim)$/.test(b)&&!TANESIZ.has(k)||k=='nori'){const n=Math.max(1,Math.ceil(q-.2));o.push(n+' '+birAd(b,n,e))}}
 return o.reduce((a,x)=>M.birlestir(a,x,e),'')}

/* kendi tariflerin: her satır bir malzeme */
const SATIR=[['ck','[cç]ay ka[sş][iı][gğ][iı]'],['cb','[cç]ay barda[gğ][iı]'],['kf','(?:kahve )?fincan[iı]?'],['yk','yemek ka[sş][iı][gğ][iı]|tbsp|tablespoons?'],['tk','tatl[iı] ka[sş][iı][gğ][iı]|tsp|teaspoons?'],['sb','su barda[gğ][iı]|bardak|cups?'],['dis','di[sş]|cloves?'],['dal','dal|sprigs?'],['avuc','avu[cç]|handfuls?'],['tutam','tutam|pinch(?:es)?'],['dilim','dilim|slices?'],['yaprak','yaprak|lea(?:f|ves)'],['demet','demet|ba[gğ]|bunch(?:es)?'],['kutu','kutu|cans?'],['paket','paket|po[sş]et|packs?|packages?'],['ka','ka[sş][iı]k|spoons?'],['kase','k[aâ]se|bowls?'],['bas','ba[sş]|heads?'],['kavanoz','kavanoz|jars?'],['sise','[sş]i[sş]e|bottles?'],['g','kg|kilo|kilogram|g|gr|gram|lbs?|pounds?|oz|ounces?'],['ml','ml|l|lt|litre|liters?'],['adet','adet|tane|pcs']].map(([b,r])=>[b,new RegExp(`^(?:${r})\\.?(?:\\s+of)?\\s+(.+)$`,'i')]);
const YAZIYLA={bir:1,iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,one:1,two:2,three:3,four:4,five:5,six:6};
const SAYI=/^((?:\d+|bir|iki|[uü][cç]|d[oö]rt|be[sş]) bu[cç]uk|iki|[uü][cç]|d[oö]rt|be[sş]|alt[iı]|yedi|sekiz|dokuz|on(?!\s+(?:bir|iki|[uü][cç]|d[oö]rt|be[sş]|alt[iı]|yedi|sekiz|dokuz)\s)|two|three|four|five|six|\d+\s+\d\/\d|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?(?:\s*-\s*\d+)?|\d*\s*[¼⅓½⅔¾]|yar[ıi]m|half|bir|one|an?)\s+(?=\S)|^(\d+(?:[.,]\d+)?)(?=(?:kg|gr?|ml|lt?)\s)/i;
function say(t){t=t.trim().toLowerCase();const z=duz(t),yb=/^(.+) bucuk$/.exec(z);if(yb)return(+yb[1]||YAZIYLA[yb[1]])+.5;if(YAZIYLA[z])return YAZIYLA[z];if(/^(yar|half)/.test(t))return .5;if(/^(bir|one|an?)$/.test(t))return 1;const f=/^(\d*)\s*([¼⅓½⅔¾])$/.exec(t);if(f)return+f[1]+KES.find(k=>k[1]==f[2])[0];const c=/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(t);if(c)return+(c[1]||0)+c[2]/c[3];return parseFloat(t.split('-').pop().replace(',','.'))}
const SIFAT=/^((?:g[oö]z karar[ıi]|ald[ıi][gğ][ıi] kadar|yeteri kadar|yeterince|bir miktar|biraz|(?:orta|b[uü]y[uü]k|k[uü][cç][uü]k) boy|b[uü]y[uü]k|k[uü][cç][uü]k|iri|orta|s[ıi]cak|[ıi]l[ıi]k|so[gğ]uk|kaynar|large|medium|small|warm|hot|cold)\s+)(.+)$/i,
 SON=/^(.+?)[\s:–-]+((?:\d+(?:[.,]\d+)?|\d+\s*\/\s*\d+|\d*\s*[¼⅓½⅔¾]|yar[ıi]m|bir)(?:\s*-\s*\d+)?(?:\s*(?:kg|kilo|gr?|gram|ml|lt?|litre|adet|tane|demet|di[sş]|paket|kutu|[sş]i[sş]e|kavanoz|dilim|dal|k[aâ]se|ba[sş]|(?:yemek|tatl[ıi]|[cç]ay) ka[sş][ıi][gğ][ıi]|(?:su|[cç]ay) barda[gğ][ıi]))?)\.?$/i;
function satirOku(s){s=s.replace(/^[\s•*–-]+/,'').trim();if(!s||/:$/.test(s))return null;
 /* "1 paket (500 gr) makarna" → "1 paket makarna (500 gr)"; "1 silme tatlı kaşığı" → "1 tatlı kaşığı" */
 s=s.replace(/^(\S+(?:\s+\S+)?)\s*(\([^)]*\))\s+(\S.*)$/,'$1 $3 $2').replace(/^(\S+\s+)(?:silme|dolu|tepeleme|heaped|level)\s+/i,'$1').replace(/^(yakla[sş][ıi]k|about)\s+/i,'').replace(/^(\S+(?:\s\d\/\d)?\s+)(yk|tk|[cç]k|sb)(?=[.\s])\.?/i,(t,a,b)=>a+({y:'yemek kaşığı',t:'tatlı kaşığı',s:'su bardağı'}[b[0].toLowerCase()]||'çay kaşığı'));
 if(M.en())s=s.replace(/^(\S+\s+)bags?\s/i,'$1pack ').replace(/^pepper\b/i,'black pepper');
 if(!SAYI.test(s)&&!M.tam(duz(s))){const z=SON.exec(s);if(z&&!/^\d{3,}$/.test(z[2]))s=z[2]+' '+z[1]}const a=SAYI.exec(s);let q=0,b='',ad=s;
 if(a){const g=s.slice(a[0].length).trim();q=say(a[1]||a[2]);b='adet';ad=g;for(const [k,r] of SATIR){const m=r.exec(g);if(m){b=k;ad=m[1];if(k=='g'&&/^k/i.test(g)||k=='ml'&&/^l/i.test(g))q*=1000;else if(k=='g'&&/^(lb|pound)/i.test(g))q*=454;else if(k=='g'&&/^o/i.test(g))q*=28;break}}if(/^(bir|one|an?)$/i.test(a[1]||'')&&b=='adet'&&!M.tam(duz(ad))){q=0;b='';ad=s}}
 /* "soğan, ince doğranmış": virgülden sonrası not */
 const li=/^(.*?)(limon|portakal|misket limonu)(?:n[ıi]n|un|[ıi]n)\s+(suyu|kabu[gğ]u|rendesi)(?:\s+rendesi)?$/i.exec(ad);if(li)ad=li[1]+li[2]+` (${li[3]})`;
 const v=/^([^,]+),\s*(.+)$/.exec(ad);if(v&&!M.tam(duz(ad)))ad=`${v[1].trim()} (${v[2].replace(/[()]/g,'')})`;
 const n=/^(.+?)\s*\(([^)]+)\)$/.exec(ad);let x=(n?n[1]:ad).replace(/[.,]+$/,''),t=M.tam(duz(x)),sf='';if(!t){const w=SIFAT.exec(x),z=w&&M.tam(duz(w[2]));if(z){t=z;sf=w[1].trim();x=w[2]}}const u=t&&t[0],nt=[sf,n&&n[2]].filter(Boolean).join(', ');
 return{k:u?u.k:duz(x),tr:u?u.tr:x,en:u?u.en:x,p:u?u.p:M.resim({ad:x}),r:u?u.r:M.reyon(x),q,b,n:nt?[nt,nt]:null}}
const HAZIRLIK=/(do[gğ]ran|k[iı]y[iı]l|rendel|dilim|k[uü]p|iri|ince|soyul|ezil|ha[sş]lan|erit|erimi|s[iı]cakl|yumu[sş]a|[cç][iı]rp|istersen|iste[gğ]e|chopp|dice|slice|mince|grate|melt|peel|crush|cook|soft|beaten|optional|room temp|to taste|thin|fine|large|small)/i;
/* "tuz, karabiber" iki malzemedir, "soğan, ince doğranmış" bir; "tuz ve karabiber" de iki */
function satirBol(s){const say=/^[\s•*–-]*[\d¼⅓½⅔¾]/,o=[];for(const p of s.split(/,(?!\d)/)){if(o.length&&!say.test(p)&&!M.tam(duz(p))&&(HAZIRLIK.test(p)||say.test(s)))o[o.length-1]+=','+p;else o.push(p)}
 return o.flatMap(p=>{const v=p.split(/\s+(?:ve|and|&)\s+/i);return v.length>1&&!M.tam(duz(p))&&v.every(x=>M.tam(duz(x))||SAYI.test(x)&&M.URUN[satirOku(x)?.k])?v:[p]})}
const MALZ=new Map();
function malz(t){if(!MALZ.has(t))MALZ.set(t,t.metin!=null?t.metin.split(/\n+/).flatMap(satirBol).map(satirOku).filter(Boolean):t.m.map(([k,q,b,a,e])=>{const u=URUN[k]||{tr:k,en:k,p:'',r:'diger'};return{k,tr:u.tr,en:u.en,p:u.p,r:u.r,q,b,n:a?[a,e]:null,al:t.al?.[k]}}));return MALZ.get(t)}
const kendin=b=>({id:b.id,ad:[b.ad,b.ad],mu:'benim',tu:'benim',kisi:b.k,dk:0,metin:b.m,a:b.a.split(/\n+/).map(s=>s.replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean).map(s=>[s,s])});
/* aynı malzeme birkaç yemekte geçiyorsa tek satır olur */
function topla(P){const G=new Map();for(const [t,k] of P)for(const i of malz(t)){let g=G.get(i.k);if(!g)G.set(i.k,g={...i,say:new Map(),ic:new Set(),alis:[]});const q=i.q*(i.k=='sivi yag'&&i.n&&/k[ıi]zart/.test(i.n[0])?1:k/t.kisi);if(i.al){let a=g.alis.find(a=>a[0]==i.al[0]);if(!a)g.alis.push(a=[...i.al,new Map()]);a[2].set(i.b,(a[2].get(i.b)||0)+q)}g.say.set(i.b,(g.say.get(i.b)||0)+q);g.ic.add(t)}return[...G.values()]}
/* "olgun" ile "olgun ama sert" yan yana yazılmaz: dar olan kalır */
const kel=a=>duz(a[1]).split(/[^a-z0-9%]+/),notlar=g=>g.alis.filter((a,i)=>!g.alis.some((b,j)=>j!=i&&kel(a).every(w=>kel(b).includes(w))&&(kel(b).length>kel(a).length||j<i)));
/* iki ayrı tür gerekiyorsa hangisinden ne kadar: "2 kutu: ezilmiş; 1 kutu: doğranmış" */
const notYaz=(g,e)=>{const A=notlar(g);return A.map(a=>{const m=A.length>1?marketMik(a[2],g.k,e):'';return(m?m+': ':'')+a[e?1:0]}).join('; ')};
const ihtiyac=(g,e)=>[...g.say].filter(x=>x[1]).map(([b,q])=>olcuYaz(q,b,e)).join(' + ');

/* her mutfakta duran şeyler listeye kendiliğinden eklenmez. "Evde var" dediğin kuru gıdayı da hatırlar */
const KILER=new Set('tuz,karabiber,sivi yag,zeytinyagi,un,seker,sirke,pul biber,kimyon,kuru nane,kekik,kirmizi toz biber,tarcin,buz,kabartma tozu,karbonat,vanilya,nisasta,defne yapragi,toz sarimsak,yenibahar,oregano,zerdecal,su'.split(','));
/* kızartmalık yağ kadar çoksa evde olduğu varsayılmaz */
const AZ=/^(yk|tk|ck|ka|tutam|dal|yaprak|tabaka|)$/;
const kiler=i=>(KILER.has(i.k)||evde.has(i.k)&&(!i.say||[...i.say.keys()].every(b=>AZ.test(b))))&&!(i.say&&(YAG.test(i.k)&&yagMl(i.say)>=500||/^(un|seker)$/.test(i.k)&&(tekOlcu(new Map([['g',0],...i.say]),i.k).get('g')||0)>=1000))&&!i.alis?.some(a=>/çubuk|ekmeklik|malt|Macar/.test(a[0]));

/* veri */
function hazirla(){HEP=[...(window.TARIF?.liste||[]),...benim.map(kendin)];T=new Map(HEP.map(t=>[t.id,t]));plan=plan.filter(p=>T.has(p.id))}
let yuk;const yukle=()=>yuk||=new Promise((ok,no)=>{if(window.TARIF)return ok();const s=document.createElement('script');s.src='tarifler.js';s.onload=ok;s.onerror=()=>{yuk=null;s.remove();no()};document.body.append(s)}).then(()=>{hazirla();ciz()});
const mutAd=id=>id=='benim'?y('Benim tariflerim','My recipes'):(window.TARIF.mutfak.find(m=>m[0]==id)||[,'',''])[1+d()];
const sure=n=>[n>=60?`${Math.floor(n/60)} ${y('saat','h')}`:'',n%60?`${n%60} ${y('dk','min')}`:''].filter(Boolean).join(' ');

/* çizim */
const yedek=t=>`<span class="yedek">${malz(t).filter(i=>i.p&&!kiler(i)).slice(0,3).map(i=>cizR(i.p)).join('')}</span>`;
const foto=(t,k='')=>t.f?`<img class="foto ${k}" src="foto/${esc(t.id)}.webp" width="640" height="480" loading="lazy" decoding="async" alt="" data-t="${esc(t.id)}">`:yedek(t);
const ARTI='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="arti" d="M12 5v14M5 12h14"/><path class="tik" d="M5 12.500l4.700 4.700L19 7.500"/></svg>';
const kart=t=>{const s=plan.some(p=>p.id==t.id);return`<li class="kart${s?' secili':''}" data-t="${esc(t.id)}"><button type="button" class="ac"><span class="cer">${foto(t)}</span><span class="ad">${esc(t.ad[d()])}</span>${t.dk?`<span class="dk">${sure(t.dk)}</span>`:''}</button><button type="button" class="sec" aria-pressed="${s}" aria-label="${esc(y(`${t.ad[0]}: yapacağım`,`Cook ${t.ad[1]}`))}">${ARTI}</button></li>`};
let mut='',ara='';
const ARA=new Map();
const dizin=t=>{if(!ARA.has(t))ARA.set(t,{ad:duz(t.ad.join(' ')+' '+(t.mu=='benim'?'':window.TARIF.mutfak.find(m=>m[0]==t.mu).slice(1).join(' '))+' '+(t.u||[]).join(' ')),m:malz(t).map(i=>duz(i.tr)+' | '+duz(i.en))});return ARA.get(t)};
const uyar=(m,k)=>(' '+m).includes(' '+k);
function bulT(q){const W=duz(q).split(' ').filter(Boolean),A=[],B=[];for(const t of HEP){const x=dizin(t);if(W.every(w=>uyar(x.ad,w)))A.push(t);else if(W.every(w=>uyar(x.ad,w)||x.m.some(m=>uyar(m,w))))B.push(t)}
 const k=duz(q),n=t=>duz(t.ad[d()]).startsWith(k)?0:1;return[A.sort((a,b)=>n(a)-n(b)),B]}
const izgara=L=>`<ul class="izgara">${L.map(kart).join('')}</ul>`;
function ciz(){
 ozet();if(!T)return $('yemekler').innerHTML=`<p class="bilgi">${y('Tarifler açılıyor…','Opening the recipes…')}</p>`;
 const say=id=>HEP.filter(t=>t.mu==id).length,MU=[['benim'],...window.TARIF.mutfak].filter(m=>say(m[0]));
 $('mCip').innerHTML=[['','' ],...MU].map(([id])=>`<button type="button" class="mc" data-m="${id}" aria-pressed="${id==(ara.trim()?'':mut)}">${id?esc(mutAd(id)):y('Hepsi','All')}</button>`).join('')+`<button type="button" class="mc yeni">${y('+ Kendi tarifim','+ My own recipe')}</button>`;
 let h='';
 if(ara.trim()){const [A,B]=bulT(ara);h=A.length||B.length?(A.length?izgara(A):'')+(B.length?`<section class="tur"><h2>${esc(y(`İçinde “${ara.trim()}” olanlar`,`Made with “${ara.trim()}”`))}</h2>${izgara(B)}</section>`:''):`<div class="bilgi"><p>${esc(y(`“${ara.trim()}” bulamadım. Tarifini sen ekleyebilirsin.`,`No “${ara.trim()}” here. You can add your own recipe.`))}</p><button type="button" class="ara yeni">${y('Kendi tarifim olarak ekle','Add it as my recipe')}</button></div>`}
 else if(mut){const L=HEP.filter(t=>t.mu==mut);h=TUR.map(([id,...a])=>{const K=L.filter(t=>t.tu==id);return K.length?`<section class="tur"><h2>${a[d()]}</h2>${izgara(K)}</section>`:''}).join('')}
 else h=`<div id="plan">${planCiz()}</div>`+MU.map(([id])=>{const L=HEP.filter(t=>t.mu==id);return`<section class="raf2"><h2><button type="button" class="hepsi" data-m="${id}">${esc(mutAd(id))}<span>${L.length}</span></button></h2><ul class="serit">${vitrin(L).map(kart).join('')}${L.length>8?`<li class="kart son"><button type="button" class="hepsi" data-m="${id}">${y(`${L.length} tarifin hepsi`,`All ${L.length} recipes`)}</button></li>`:''}</ul></section>`}).join('')+`<section class="kendin"><h2>${y('Kendi tariflerin','Your own recipes')}</h2><p>${y('Evde yaptığın yemeği yaz, malzemeleri aynı şekilde listene eklensin.','Write down a dish you make, and its ingredients go on your list the same way.')}</p><button type="button" class="ara yeni">${y('+ Kendi tarifim','+ My own recipe')}</button></section>`;
 $('yemekler').innerHTML=h}
/* şeritte önce ana yemekler, araya çorba ve sebze: hep çorbayla başlamasın */
function vitrin(L){const F=L.filter(t=>t.f);if(F.length>7)L=F;const G=TUR.map(([id])=>L.filter(t=>t.tu==id)).filter(g=>g.length).sort((a,b)=>(b[0].tu=='ana')-(a[0].tu=='ana')||b.length-a.length),o=[];for(let i=0;o.length<Math.min(8,L.length);i++)for(const g of G)if(g[i]&&o.length<8)o.push(g[i]);return o}
function planCiz(){const P=plan.filter(p=>p.e);if(!P.length)return'';return`<section class="plan"><h2>${y('Yapacakların','You’re cooking')}</h2><ul>${P.map(p=>{const t=T.get(p.id);return`<li data-t="${esc(p.id)}"><button type="button" class="ac"><span class="tabak">${foto(t)}</span><span><b>${esc(t.ad[d()])}</b>${y(`${p.k} kişilik, tarifi aç`,`Serves ${p.k}, open recipe`)}</span></button><button type="button" class="yaptim">${y('Yaptım','Done')}</button></li>`}).join('')}</ul></section>`}
function ozet(){const Y=plan.filter(p=>!p.e),n=(Y.length?Y:plan).length;
 $('secili').innerHTML=n?`<span class="sayi">${n}</span>${Y.length?y('yemek seçtin',n==1?'dish picked':'dishes picked'):y('yemek yapacaksın',n==1?'dish to cook':'dishes to cook')}`:T?`<span class="sayi">${HEP.length}</span>${y('tarif var','recipes')}`:'';
 const A=T?(Y.length?Y:plan).slice(-4).map(p=>T.get(p.id)):[],id=A.map(t=>t.id).join();if($('masa').dataset.k!==id||!$('masa').firstChild){const e=new Set(($('masa').dataset.k||'').split(','));$('masa').dataset.k=id;$('masa').dataset.n=A.length;$('masa').innerHTML=A.length?A.map(t=>`<span class="tabak${e.has(t.id)?'':' dus'}">${foto(t)}</span>`).join(''):'<img class="bos" src="resim/tabakcatal.webp" alt="" width="256" height="256">'}
 const b=$('gor');b.hidden=!T||!Y.length;b.innerHTML=`<span>${y('Alınacaklara bak','See what to buy')}</span><b>${Y.length}</b>`}

/* seçim */
function sec(id,ac){const i=plan.findIndex(p=>p.id==id);if(i<0)plan.push({id,k:T.get(id).kisi,e:false});else if(!ac){const p=plan[i];plan.splice(i,1);if(p.e){yazPlan();tazele(id);return not(y(`${T.get(id).ad[0]} yapacaklarından çıktı.`,`${T.get(id).ad[1]} is off your cooking list.`),()=>koyPlan(p,i))}if(!plan.some(p=>!p.e))isaret.clear()}yazPlan();tazele(id)}
/* geri alırken yalnızca çıkan yemek yerine konur, arada seçtiklerin kalır */
function koyPlan(p,i){if(!plan.some(q=>q.id==p.id)&&T.has(p.id))plan.splice(Math.min(i,plan.length),0,p);yazPlan();tazele(p.id)}
function yaptim(id){const i=plan.findIndex(p=>p.id==id);if(i<0)return;const [p]=plan.splice(i,1);yazPlan();tazele(id);not(y('Afiyet olsun.','Enjoy your meal.'),()=>koyPlan(p,i))}
function tazele(id){const v=plan.some(p=>p.id==id);for(const k of document.querySelectorAll(`.kart[data-t="${CSS.escape(id)}"]`)){k.classList.toggle('secili',v);k.querySelector('.sec').setAttribute('aria-pressed',v)}
 /* üstteki "Yapacakların" uzayıp kısalınca baktığın yer kaymasın */
 const L=$('plan');if(L){const h=L.offsetHeight,g=L.getBoundingClientRect().bottom<0;L.innerHTML=planCiz();if(g)scrollBy(0,L.offsetHeight-h)}ozet()}

/* tarif sayfası */
/* "CC BY-SA 3.0" → lisansın sayfası */
function lisans(l){const m=/^CC (BY(?:-SA)?) (\d\.\d)(?: (\w+))?$/.exec(l);return m?`https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3]?m[3].toLowerCase()+'/':''}`:l=='CC0'?'https://creativecommons.org/publicdomain/zero/1.0/':''}
const lisAd=l=>l=='Public domain'?y('kamu malı','public domain'):l;
let acikT=null,kac=4,kilit=null;
const adim=(k,s)=>`<div class="kisi"><button type="button" data-n="-1" aria-label="${y('Kişi sayısını azalt','Fewer servings')}"${k<=1?' disabled':''}>−</button><span aria-live="polite">${s||y(`${k} kişilik`,`Serves ${k}`)}</span><button type="button" data-n="1" aria-label="${y('Kişi sayısını artır','More servings')}"${k>=30?' disabled':''}>+</button></div>`;
function acT(id){const t=T.get(id);if(!t)return;acikT=t;kac=plan.find(p=>p.id==id)?.k||t.kisi;cizT();$('tarif').showModal();$('tarif').scrollTop=0;$('tBas').focus({preventScroll:true});uyanik(true)}
function cizT(){const t=acikT,p=plan.find(p=>p.id==t.id),L=topla([[t,kac]]),K=new Set(malz(t).map(i=>i.b)),olc=['sb','yk','tk'].filter(b=>K.has(b)).map(b=>({sb:y('1 su bardağı 250 ml','1 cup is 250 ml'),yk:y('1 yemek kaşığı 15 ml','1 tbsp is 15 ml'),tk:y('1 tatlı kaşığı 5 ml (ölçü kaşığında 1 tsp)','1 tsp is 5 ml')})[b]);
 $('tarif').innerHTML=`<button type="button" class="kapat" aria-label="${y('Kapat','Close')}">×</button><div class="kapak">${foto(t,'genis')}</div>
 <div class="govde"><h2 id="tBas" tabindex="-1">${esc(t.ad[d()])}</h2><p class="alt">${[t.u?t.u[d()]:t.mu=='benim'?'':mutAd(t.mu)+y(' mutfağı',''),t.dk?sure(t.dk):''].filter(Boolean).map(esc).join(', ')}</p>
 <div class="bas"><h3>${y('Malzemeler','Ingredients')}</h3>${adim(kac)}</div>
 <ul class="mal">${L.map(i=>`<li>${cizR(i.p)}<span>${esc(i[M.en()?'en':'tr'])}${i.n?`<small>${esc(i.n[d()])}</small>`:''}</span><b>${esc(ihtiyac(i,M.en()))}</b></li>`).join('')}</ul>
 ${olc.length?`<p class="olcu">${olc.join(', ')}.</p>`:''}
 ${t.a.length?`<h3>${y('Yapılışı','Method')}</h3><ol class="yap">${t.a.map(a=>`<li>${esc(a[d()])}</li>`).join('')}</ol>`:''}
 ${t.ipucu?`<p class="ipucu">${esc(t.ipucu[d()])}</p>`:''}
 ${t.y?`<p class="olcu">${y('Yumurtanın sarısı yumuşak kalır. Hamileler, küçük çocuklar ve yaşlılar için iyice katılaşana kadar pişir.','The yolks stay soft. For pregnant women, small children and older people, cook the eggs until they are firm.')}</p>`:''}
 ${t.k?`<h3>${y('Ölçü nereden?','Where the amounts come from')}</h3><p class="nere">${esc(y(`${t.k[0]} tarif karşılaştırıldı, ölçüler en yaygın olanlara göre seçildi. ${t.k[1]}`,`We compared ${t.k[0]} recipes and based the amounts on the most common ones. ${t.k[2]}`))}</p>`:''}
 ${t.mu=='benim'?`<button type="button" class="ara" id="tDuz">${y('Tarifi düzenle','Edit recipe')}</button>`:t.f?`<p class="kaynak">${y('Fotoğraf','Photo')}: <a href="${esc(t.f[2])}" target="_blank" rel="noopener">${esc(t.f[0])}</a>, ${lisans(t.f[1])?`<a href="${lisans(t.f[1])}" target="_blank" rel="noopener">${esc(t.f[1])}</a>`:esc(lisAd(t.f[1]))}, ${y('kırpıldı','cropped')}</p>`:''}</div>
 <div class="ayak">${p?.e?`<button type="button" id="tYine">${y('Yeniden al','Buy again')}</button><button type="button" id="tYaptim" class="kir">${y('Yaptım','Done')}</button>`:`<button type="button" id="tSec" aria-pressed="${!!p}">${p?y('✓ Seçildi','✓ Picked'):y('Seç','Pick')}</button><button type="button" id="tEkle" class="kir">${y('Alınacaklara bak','See what to buy')}</button>`}</div>`}
/* yemek yaparken ekran kararmasın */
async function uyanik(a){try{if(a&&$('tarif').open&&!document.hidden){if(!kilit||kilit.released)kilit=await navigator.wakeLock?.request('screen')}else if(!a){await kilit?.release();kilit=null}}catch{}}
document.addEventListener('visibilitychange',()=>uyanik(!document.hidden&&$('tarif').open));
$('tarif').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=acikT.id;
 if(b.classList.contains('kapat'))$('tarif').close();
 else if(b.dataset.n){kac=kis(kac+ +b.dataset.n);const p=plan.find(p=>p.id==id);if(p&&!p.e){p.k=kac;yazPlan()}const n=b.dataset.n;cizT();odak('tarif',`[data-n="${n}"]`)}
 else if(b.id=='tSec'){sec(id);const p=plan.find(p=>p.id==id);if(p){p.k=kac;yazPlan()}cizT();$('tSec').focus({preventScroll:true})}
 else if(b.id=='tEkle'){const p=plan.find(p=>p.id==id);if(p)p.k=kac;else{sec(id,1);plan.find(p=>p.id==id).k=kac}yazPlan();$('tarif').close();acM()}
 else if(b.id=='tYine'){$('tarif').close();acM(id,kac)}
 else if(b.id=='tYaptim'){$('tarif').close();yaptim(id)}
 else if(b.id=='tDuz'){$('tarif').close();acK(id)}};
$('tarif').onclose=()=>{uyanik(false);if(acikT)document.querySelector(`#yemekler [data-t="${CSS.escape(acikT.id)}"] .ac`)?.focus({preventScroll:true})};
const odak=(k,s)=>{const L=[...$(k).querySelectorAll(s)],b=L.find(x=>!x.disabled);(b||$(k).querySelector('h2')).focus({preventScroll:true})};

/* malzeme sayfası: seçilen bütün yemekler tek listede */
/* işaretler sayfa kapanınca unutulmaz: bir yemek daha seçip dönünce baştan işaretlemezsin.
   tek: önceden eklenmiş bir yemeği yeniden almak için açıldı; listende duranlar işaretsiz gelir */
let isaret=new Map(),tek=null;
const secilen=()=>tek?[[T.get(tek.id),tek.k,tek]]:plan.filter(p=>!p.e).map(p=>[T.get(p.id),p.k,p]);
const isr=()=>tek?tek.isaret:isaret;
const var_=i=>isr().has(i.k)?isr().get(i.k):!kiler(i)&&!(tek&&M.listede(i.k));
function acM(id,k){tek=id?{id,k,isaret:new Map()}:null;cizM();$('malz').showModal();$('malz').scrollTop=0;$('zBas').focus({preventScroll:true})}
function cizM(){const P=secilen(),L=topla(P),cok=P.length>1,S=window.SOZLUK.REYON.map(r=>r[0]);L.sort((a,b)=>S.indexOf(a.r)-S.indexOf(b.r));
 const satir=i=>{const v=M.listede(i.k),a=!kiler(i)&&marketMik(i.say,i.k,M.en())||ihtiyac(i,M.en()),n=[notYaz(i,M.en()),cok&&i.ic.size<P.length?[...i.ic].map(t=>t.ad[d()]).join(', '):'',v?y('listende var','already on your list')+(v.m?`: ${M.mAd(v)}`:''):''].filter(Boolean).join(' · ');return`<li><label><input type="checkbox" data-k="${esc(i.k)}"${var_(i)?' checked':''}>${cizR(i.p)}<span>${esc(i[M.en()?'en':'tr'])}${n?`<small>${esc(n)}</small>`:''}</span><b>${esc(a)}</b></label></li>`};
 const A=L.filter(i=>!kiler(i)),E=L.filter(kiler);
 $('malz').innerHTML=`<button type="button" class="kapat" aria-label="${y('Kapat','Close')}">×</button><div class="govde"><h2 id="zBas" tabindex="-1">${y('Ne lazım?','What do you need?')}</h2>
 <ul class="sofra">${P.map(([t,k])=>`<li data-t="${esc(t.id)}"><span class="tabak">${foto(t)}</span><span class="ad">${esc(t.ad[d()])}</span>${adim(k,k)}${tek?'':`<button type="button" class="cikar" aria-label="${esc(y(`${t.ad[0]}: vazgeç`,`Remove ${t.ad[1]}`))}">×</button>`}</li>`).join('')}</ul><p class="olcu">${y('Yemeğin yanındaki sayı, kaç kişilik yapacağın.','The number beside each dish is how many it serves.')}</p>
 ${A.length?`<h3>${y('Alınacaklar','To buy')}</h3><p class="olcu">${y('Evde olanın işaretini kaldır.','Untick what you already have.')}</p><ul class="mal sec2">${A.map(satir).join('')}</ul>`:''}
 ${E.length?`<h3>${y('Evde vardır','Probably at home')}</h3><p class="olcu">${y('Bunları eklemem. Bittiyse işaretle.','I won’t add these. Tick any you’ve run out of.')}</p><ul class="mal sec2">${E.map(satir).join('')}</ul>`:''}</div>
 <div class="ayak"><button type="button" id="mEkle" class="kir"></button></div>`;dugme(L)}
const dugme=L=>{const n=L.filter(var_).length;$('mEkle').textContent=n?y(`Listeye ekle (${n})`,`Add to my list (${n})`):y('Hepsi evde var, tamam','I have it all, done')};
$('malz').onchange=e=>{const c=e.target;if(!c.dataset.k)return;isr().set(c.dataset.k,c.checked);dugme(topla(secilen()))};
$('malz').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=b.closest('[data-t]'),id=l?.dataset.t,p=id&&(tek||plan.find(p=>p.id==id));
 if(b.id=='mEkle')return ekle();if(!p)return $('malz').close();
 if(b.classList.contains('cikar')){sec(id);if(!secilen().length)return $('malz').close();const s=$('malz').scrollTop;cizM();$('malz').scrollTop=s;odak('malz','.cikar');return}
 p.k=kis(p.k+ +b.dataset.n);if(!tek)yazPlan();const s=$('malz').scrollTop,n=b.dataset.n;cizM();$('malz').scrollTop=s;odak('malz',`[data-t="${CSS.escape(id)}"] [data-n="${n}"]`)};
function ekle(){const P=secilen(),L=topla(P),A=L.filter(var_),onceki=[...evde],eskiIs=[...isaret],tekId=tek?.id,eskiK=tek&&plan.find(p=>p.id==tek.id)?.k;
 /* baharat gibi kaşıkla kullanılanlarda "evde var" dediğini bir dahakine hatırlar, "bitti" dediğini unutur */
 for(const [k,v] of isr()){const i=L.find(i=>i.k==k);if(!i)continue;if(!v&&i.r=='kuru'&&!KILER.has(k)&&!M.listede(k)&&[...i.say.keys()].every(b=>AZ.test(b)))evde.add(k);else if(v)evde.delete(k)}depo.koy('evde',[...evde]);
 const ids=P.map(([,,p])=>p.id),o=A.length?M.tariften(A.map(i=>({k:i.k,ad:i[M.en()?'en':'tr'],mo:[marketMik(i.say,i.k,false),marketMik(i.say,i.k,true)],ham:[...i.say],no:i.alis.length?[notYaz(i,false),notYaz(i,true)]:null}))):null;
 const yeniden=!!tek;if(tek){const p=plan.find(p=>p.id==tek.id);if(p)p.k=tek.k;tek=null}else{for(const [,,p] of P)p.e=true;isaret.clear()}yazPlan();$('malz').close();mut=ara='';$('tAra').value='';ciz();$('mCip').scrollLeft=0;scrollTo(0,0);
 const geri=()=>{o?.geri();evde=new Set(onceki);depo.koy('evde',onceki);if(yeniden){const p=plan.find(p=>p.id==tekId);if(p)p.k=eskiK}else{for(const p of plan)if(ids.includes(p.id))p.e=false;isaret=new Map([...eskiIs,...isaret])}yazPlan();ciz()};
 if(!o)return not(y('Yapacaklarına eklendi.','Added to what you’re cooking.'),geri);
 M.git('liste');scrollTo(0,0);for(const i of o.id)M.parla(i);not(y(`${A.length} malzeme listene eklendi.`,`${A.length} ingredient${A.length==1?'':'s'} added to your list.`),geri)}
$('gor').onclick=()=>acM();

/* kendi tarifin */
let acikK='';
/* yarım kalan her tarifin taslağı ayrı durur */
const taslaklar=()=>{const t=depo.al('tarifTaslak',null);return t&&typeof t=='object'?t:{}},taslakYaz=v=>{const t=taslaklar();if(v)t[acikK]=v;else delete t[acikK];depo.koy('tarifTaslak',t)};
function acK(id,ad=''){acikK=id||'';const b=benim.find(b=>b.id==id);const ts=taslaklar()[acikK],q=ts&&['ad','m','a'].some(k=>typeof ts[k]=='string'&&ts[k].trim())&&(!ad||duz(ts.ad||'')==duz(ad))?ts:null;$('kBas').textContent=b?y('Tarifi düzenle','Edit recipe'):y('Kendi tarifim','My own recipe');$('kAd').value=q?q.ad||ad:b?b.ad:ad;$('kKisi').value=q?kis(q.k):b?b.k:4;$('kMalz').value=q?q.m||'':b?b.m:'';$('kYap').value=q?q.a||'':b?b.a:'';$('kSil').hidden=!b;$('kendi').showModal();$('kendi').scrollTop=0;if(!b&&!ad)$('kAd').focus()}
/* yarım kalan tarif kaybolmasın */
$('kForm').oninput=()=>taslakYaz({ad:$('kAd').value,k:$('kKisi').value,m:$('kMalz').value,a:$('kYap').value});
const benimYaz=()=>{depo.koy('tarif',benim);MALZ.clear();ARA.clear();hazirla();yazPlan();ciz()};
$('kForm').onsubmit=e=>{e.preventDefault();const ad=$('kAd').value.trim(),m=$('kMalz').value.trim();if(!ad||!m)return;const b={id:acikK||'b-'+M.kimlik(),ad,k:kis($('kKisi').value),m,a:$('kYap').value.trim()},i=benim.findIndex(x=>x.id==b.id);if(i<0)benim.push(b);else benim[i]=b;taslakYaz();$('kendi').close();ara='';$('tAra').value='';if(i<0)mut='';benimYaz();if(!mut)$('mCip').scrollLeft=0;acT(b.id)};
$('kSil').onclick=()=>{const i=benim.findIndex(b=>b.id==acikK),x=benim[i],j=plan.findIndex(p=>p.id==acikK),p=plan[j];if(!x)return;benim.splice(i,1);taslakYaz();if(!plan.some(p=>!p.e&&p.id!=acikK))isaret.clear();$('kendi').close();if(!benim.length&&mut=='benim')mut='';benimYaz();not(y('Tarif silindi.','Recipe deleted.'),()=>{if(!benim.some(b=>b.id==x.id))benim.splice(i,0,x);if(p&&!plan.some(q=>q.id==p.id))plan.splice(Math.min(j,plan.length),0,p);benimYaz()})};
$('kKapat').onclick=()=>$('kendi').close();

/* olaylar */
$('yemekler').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.closest('[data-t]')?.dataset.t;
 if(b.classList.contains('hepsi'))return mutfak(b.dataset.m);if(b.classList.contains('yeni'))return acK('',ara.trim().slice(0,1).toLocaleUpperCase(M.en()?'en':'tr')+ara.trim().slice(1));
 if(b.classList.contains('sec'))return sec(id);if(b.classList.contains('ac'))return acT(id);
 if(b.classList.contains('yaptim'))yaptim(id)};
function mutfak(m){mut=m;ara='';$('tAra').value='';ciz();const u=$('mutfaklar').getBoundingClientRect().top;if(u<=0||m)scrollTo(0,scrollY+$('yemekler').getBoundingClientRect().top-$('mutfaklar').offsetHeight);$('mCip').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
$('mCip').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.classList.contains('yeni')?acK(''):mutfak(b.dataset.m)};
$('tAra').oninput=()=>{ara=$('tAra').value;ciz()};
/* klavye açılınca sonuçlara yer kalsın */
$('tAra').onfocus=()=>setTimeout(()=>{const u=$('tAra').getBoundingClientRect().top-10;if(Math.abs(u)>4)scrollBy(0,u)},60);
$('tAra').onkeydown=e=>{if(e.key=='Enter')$('tAra').blur()};
/* inmeyen fotoğrafın yerine malzemelerin resmi */
document.addEventListener('error',e=>{const i=e.target;if(i.classList?.contains('foto')){const t=T?.get(i.dataset.t);if(t)i.outerHTML=yedek(t)}},true);
addEventListener('market-dil',()=>{if(T||M.bolum()=='tarif')ciz()});
addEventListener('market-gorunum',e=>{if(e.detail!='tarif')return;if(T)ozet();else{ciz();yukle().catch(()=>$('yemekler').innerHTML=`<div class="bilgi"><p>${y('Tarifler açılmadı. İnternetini kontrol et.','The recipes didn’t open. Check your connection.')}</p><button type="button" class="ara" id="tekrar">${y('Yeniden dene','Try again')}</button></div>`)}});
$('yemekler').addEventListener('click',e=>{if(e.target.id=='tekrar')dispatchEvent(new CustomEvent('market-gorunum',{detail:'tarif'}))});
addEventListener('storage',e=>{if(/^market-(plan|tarif|evde)$/.test(e.key)){oku();if(T){MALZ.clear();ARA.clear();hazirla();ciz()}}});
if(M.bolum()=='tarif')dispatchEvent(new CustomEvent('market-gorunum',{detail:'tarif'}));
/* geri hareketi: mutfaktan ya da aramadan bütün yemeklere */
function geri(){if(!mut&&!ara.trim())return false;mut=ara='';$('tAra').value='';ciz();$('mCip').scrollLeft=0;scrollTo(0,0);return true}
window.YEMEK={geri,satirOku,satirBol,topla,marketMik,ihtiyac,olcuYaz,get T(){return T},malz,yukle};
}
