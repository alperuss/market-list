/* Resimler ve dolan sepet. Hazır 3D resimler resim/ klasöründe (Microsoft Fluent Emoji, MIT);
   şişe, kavanoz, kutu gibi eksikler burada istenen renkte çizilir. Işık sol üstten gelir. */
{
const g=(id,D,x2=1,y2=0)=>`<linearGradient id="g${id}" x2="${x2}" y2="${y2}">${D.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
 g('I',[[0,'#fff',.5],[.38,'#fff',0],[.6,'#000',0],[1,'#000',.32]],1,.25)+g('M',[[0,'#fdfefe'],[.5,'#c9d1d6'],[1,'#8d979d']])+g('B',[[0,'#fff'],[1,'#d3dce6']])
 +g('S',[[0,'#f4523b'],[1,'#b51d0b']],1,1)+g('K',[[0,'#ff7a63'],[1,'#cf2a15']],0,1)+g('H',[[0,'#5a5a5a'],[1,'#1c1c1c']],1,1)}</defs></svg>`);
/* gölgeli yüzey: önce renk, üstüne ışık */
const p=(d,c,k='')=>`<path d="${d}" fill="${c}" ${k}/><path d="${d}" fill="url(#gI)" ${k}/>`;
const isik=d=>`<path d="${d}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".6"/>`;
const SEKIL={
sise:c=>p('M26 2h12q1.500 0 1.500 1.500V8h-15V3.500Q24.500 2 26 2z','#e8412b')+p('M26 8h12v9c0 6 9 8 9 17v24a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5V34c0-9 9-11 9-17z',c)+`<path d="M17 36h30v16H17z" fill="#fff8e2"/><circle cx="32" cy="44" r="5.200" fill="${c}" stroke="#0002"/>`+isik('M21.500 33c1-5 6-7 7-13'),
kavanoz:c=>p('M14 24q0-7 6-8h24q6 1 6 8v32q0 7-7 7H21q-7 0-7-7z',c)+`<rect x="14" y="33" width="36" height="17" fill="#fff8e2"/><circle cx="32" cy="41.500" r="5" fill="${c}" stroke="#0002"/>`+p('M16 4h32q3 0 3 3v7q0 3-3 3H16q-3 0-3-3V7q0-3 3-3z','#d9a441')+isik('M18.500 23v7M18.500 53v4'),
karton:c=>`<path d="M14 22L22 9h20l8 13v39a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2z" fill="url(#gB)"/>`+p('M14 22L22 9h20l8 13z',c)+p('M22 2h20q1.500 0 1.500 1.500V10h-23V3.500Q20.500 2 22 2z',c)+p('M14 40c7-5 12 4 18 0s11-4 18 0v14H14z',c)+'<path d="M39 22h11v39a2 2 0 0 1-2 2h-9z" fill="#0b2a55" opacity=".13"/>',
paket:c=>p('M14 15h36l4 43q0 5-5 5H15q-5 0-5-5z',c)+p('M17 3h30q2 0 2 2v11H15V5q0-2 2-2z',c)+'<path d="M15 12h34" stroke="#000" stroke-width="1.600" opacity=".22"/><ellipse cx="32" cy="39" rx="13" ry="12" fill="#fff8e2"/>'+`<path d="M32 47V34M32 40q-6-1-6-6 6 0 6 6zM32 40q6-1 6-6-6 0-6 6z" stroke="${c}" stroke-width="2.200" fill="${c}" stroke-linejoin="round" stroke-linecap="round"/><path d="M32 47V34M32 40q-6-1-6-6 6 0 6 6zM32 40q6-1 6-6-6 0-6 6z" fill="#0003"/>`+isik('M15.500 22l-1.500 30'),
konserve2:c=>'<path d="M10 20v28c0 5 10 9 22 9s22-4 22-9V20z" fill="url(#gM)"/>'+p('M10 27c4 4 12 6 22 6s18-2 22-6v17c-4 4-12 6-22 6s-18-2-22-6z',c)+'<ellipse cx="32" cy="20" rx="22" ry="8" fill="#eef1f3"/><ellipse cx="32" cy="20" rx="17" ry="5.500" fill="#bcc4c9"/><path d="M24 40c4-5 11-5 14 0l4-3v6l-4-3c-3 5-10 5-14 0z" fill="#fff"/>',
kola:c=>'<path d="M21 6h22l4 6H17z" fill="url(#gM)"/>'+p('M17 12h30v42l-4 7H21l-4-7z',c)+'<path d="M17 40c10 3 20-14 30-13v9c-10 0-20 15-30 13z" fill="#fff" opacity=".92"/><ellipse cx="32" cy="6" rx="11" ry="3" fill="#eef1f3"/><path d="M19 55h26l-2 6H21z" fill="url(#gM)"/>'+isik('M21.500 17v18'),
kutu:c=>`<path d="M9 15l8-9h38l-6 9z" fill="${c}"/><path d="M9 15l8-9h38l-6 9z" fill="#fff" opacity=".55"/><path d="M49 15l6-9v45l-6 10z" fill="${c}"/><path d="M49 15l6-9v45l-6 10z" opacity=".35"/>`+p('M9 15h40v46H11q-2 0-2-2z',c)+`<rect x="15" y="24" width="28" height="21" rx="4" fill="#fff8e2"/><path d="M20 31h18M20 38h11" stroke="${c}" stroke-width="3.400" stroke-linecap="round"/>`,
kap:c=>'<path d="M11 18h42l-5 38q-1 6-7 6H23q-6 0-7-6z" fill="url(#gB)"/>'+p('M13.500 32h37l-2.200 17H15.700z',c)+p('M10 9h44q3 0 3 3v5q0 3-3 3H10q-3 0-3-3v-5q0-3 3-3z',c)+'<circle cx="32" cy="40.500" r="5" fill="#fff"/>'+isik('M13 13h16'),
pompa:c=>'<path d="M29 3h15a3 3 0 0 1 0 6h-9v7h-6z" fill="#4a4f57"/><rect x="24" y="14" width="16" height="7" rx="2" fill="#656b75"/>'+p('M24 20h16q9 0 9 9v25q0 9-9 9H24q-9 0-9-9V29q0-9 9-9z',c)+`<rect x="21" y="32" width="22" height="19" rx="4" fill="#fff"/><path d="M32 35c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z" fill="${c}"/>`+isik('M19.500 30v22'),
sprey:c=>p('M21 4h20c4 0 7 2 8 6l-9 3v5H24V11h-8z','#f04a34')+'<path d="M41 13c1 4 3 6 6 8" stroke="#b51d0b" stroke-width="3.400" stroke-linecap="round" fill="none"/>'+p('M26 18h12v6c0 5 9 7 9 15v20a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V39c0-8 9-10 9-15z',c)+`<rect x="22" y="40" width="20" height="15" rx="3" fill="#fff"/><path d="M27 48l3.500 3.500L37 44" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`+isik('M21 38c1-5 6-7 7-12'),
bidon:c=>p('M19 2h13q2 0 2 2v8H17V4q0-2 2-2z','#f7f7f7')+p('M16 11h20c11 0 17 8 17 19v27q0 6-6 6H16q-6 0-6-6V19q0-8 6-8zM38 21v14h8c0-7-2-12-8-14z',c,'fill-rule="evenodd"')+`<rect x="16" y="39" width="30" height="17" rx="4" fill="#fff"/><circle cx="25" cy="47.500" r="4.500" fill="${c}"/><circle cx="35" cy="45" r="3" fill="${c}" opacity=".7"/><circle cx="37" cy="51" r="2" fill="${c}" opacity=".5"/>`+isik('M15 20v14'),
tup:c=>'<g transform="rotate(38 32 32)">'+p('M20 6h24l-4 42H24z',c)+p('M19 0h26v8H19z',c)+'<rect x="25" y="48" width="14" height="13" rx="2.500" fill="url(#gB)" stroke="#0002"/><path d="M22.500 21h19l-1.400 14H23.900z" fill="#fff"/>'+isik('M24.500 10l.700 8')+'</g>',
mendil:c=>'<path d="M19 27C17 16 24 14 22 4c8 1 10 6 14 6 5 0 6-4 10-3-3 7 1 12-1 20z" fill="url(#gB)" stroke="#0b2a5522"/><path d="M31 27c-2-7 3-9 4-17" stroke="#0b2a55" stroke-width="1.500" opacity=".2" fill="none"/>'+p('M10 25h44q4 0 4 4v27q0 5-5 5H11q-5 0-5-5V29q0-4 4-4z',c)+'<path d="M15 28h34" stroke="#000" stroke-width="3" stroke-linecap="round" opacity=".28"/><g fill="#fff" opacity=".85"><circle cx="20" cy="45" r="4"/><circle cx="32" cy="45" r="4"/><circle cx="44" cy="45" r="4"/></g>',
cips:c=>p('M13 6l3 3 3-3 3 3 3-3 3 3 4-3 4 3 3-3 3 3 3-3 3 3 3-3c-2 15-2 37 0 52l-3-3-3 3-3-3-3 3-3-3-4 3-4-3-3 3-3-3-3 3-3-3-3 3c2-15 2-37 0-52z',c)+'<ellipse cx="32" cy="35" rx="13" ry="10" fill="#ffd21f"/><path d="M23 37c4-7 13-8 18-3-3 6-13 8-18 3z" fill="#f09a1c"/><path d="M20 15h24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>'+isik('M18 20c-.600 10-.600 20 0 30'),
kok:c=>'<path d="M31 25C24 21 17 13 19 3c8 3 12 11 13 22z" fill="#2f9e4f"/><path d="M33 25c0-10 5-19 13-22 2 9-4 18-13 22z" fill="#1d7a3a"/><path d="M32 24c-4-7-3-16 0-22 4 7 4 15 0 22z" fill="#4cc06d"/>'+p('M32 23c13-3 20 5 19 15-1 9-11 14-17 24-1 1-3 1-4 0-6-10-16-15-17-24-1-10 6-18 19-15z',c)+isik('M19.500 39c-1-5 2-9 6-10'),
sap:c=>['M20 60L14 26','M32 61V24','M44 60l6-34'].map((d,i)=>`<path d="${d}" stroke="#f1f6df" stroke-width="10" stroke-linecap="round"/><path d="${['M18.500 50L14 26','M32 50V24','M45.500 50L50 26'][i]}" stroke="${c}" stroke-width="10"/>`).join('')+[['M14 28C6 20 5 10 9 3c6 5 10 14 9 24z',.0],['M32 26c-7-7-7-17 0-24 7 7 7 17 0 24z',0],['M50 28c-5-10-2-20 5-25 5 8 3 18-1 25z',0]].map(([d])=>p(d,c)).join('')+'<path d="M13 43h38" stroke="#e8412b" stroke-width="5" stroke-linecap="round"/><path d="M17 36l2 18M29.500 32v22" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/>',
sosis:c=>`<path d="M8 40l-5 3M56 22l5-4" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M15 41C25 47 44 40 50 25" stroke="${c}" stroke-width="19" stroke-linecap="round" fill="none"/><path d="M14 46C27 54 49 45 56 27" stroke="#000" stroke-width="5" stroke-linecap="round" fill="none" opacity=".16"/><path d="M15 36C25 39 38 34 44 23" stroke="#fff" stroke-width="3.400" stroke-linecap="round" fill="none" opacity=".55"/>`,
kese:c=>p('M12 12l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3v48a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z',c)+'<path d="M24 27c0 13 16 13 16 0" stroke="#5f3a10" stroke-width="3.400" stroke-linecap="round" fill="none"/>'+isik('M17 21v34')};
const boya=r=>{const[s,c]=r.split(':');return SEKIL[s]('#'+c)};

const yuva=[[98,34],[142,30],[62,44],[178,42],[120,50],[80,60],[160,58],[60,68],[186,66],[122,70]];
const sira=yuva.map((_,i)=>i).sort((a,b)=>yuva[a][1]-yuva[b][1]);
const dilim=[0,1].flatMap(r=>[...Array(7)].map((_,i)=>{const x=56+i*22+(3-i)*r*2.6;return`<rect x="${x}" y="${120+r*36}" width="13" height="28" rx="5" fill="#8f1406" opacity=".62"/><path d="M${x+11.5} ${124+r*36}v20" stroke="#ff8b76" stroke-width="1.600" stroke-linecap="round" opacity=".7"/>`})).join('');
const s=document.getElementById('sepet');
s.innerHTML=`<ellipse cx="130" cy="197" rx="98" ry="7" fill="#000" opacity=".2"/>
<path d="M42 100C42 -18 218 -18 218 100" fill="none" stroke="url(#gH)" stroke-width="9" stroke-linecap="round"/><path d="M47 80C54 -2 160 -14 196 34" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>
<path d="M30 94h200l-8 20H38z" fill="#7d1105"/>${sira.map(i=>`<g transform="translate(${yuva[i][0]-32} ${yuva[i][1]})" data-y="${i}"></g>`).join('')}
<path d="M30 102h200l-20 84q-2 10-12 10H62q-10 0-12-10z" fill="url(#gS)"/>${dilim}<rect x="20" y="92" width="220" height="19" rx="9.500" fill="url(#gK)"/><path d="M30 97h150" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".55"/>`;
const dolu={};
window.CIZIM={
 resim:r=>r.includes(':')?`<svg class="res" viewBox="0 0 64 64" aria-hidden="true">${boya(r)}</svg>`:`<img class="res" src="resim/${r}.webp" alt="" width="64" height="64" loading="lazy" decoding="async">`,
 /* L: sepetteki [kimlik, resim] çiftleri. Yalnızca yeni gelen düşer, çıkan kaybolur. */
 sepet(L){
  const simdi=new Map(L);
  for(const i in dolu)if(!simdi.has(dolu[i])){s.querySelector(`[data-y="${i}"]`).innerHTML='';delete dolu[i]}
  const icinde=new Set(Object.values(dolu));
  for(const [k,r] of L){if(icinde.has(k))continue;const i=yuva.findIndex((_,n)=>!(n in dolu));if(i<0)break;
   dolu[i]=k;s.querySelector(`[data-y="${i}"]`).innerHTML=`<g class="urun"><g transform="rotate(${[-8,7,-14,13,3,-5,9,-17,16,0][i]} 32 40)">${r.includes(':')?boya(r):`<image href="resim/${r}.webp" x="-2" y="-2" width="68" height="68"/>`}</g></g>`}
 },
 git(){s.classList.remove('git');void s.getBoundingClientRect();s.classList.add('git')}
};
s.addEventListener('animationend',e=>e.target===s&&s.classList.remove('git'));
}
