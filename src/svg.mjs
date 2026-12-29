import {readFileSync} from 'node:fs';
const mot=readFileSync(new URL('wordmark.txt',import.meta.url),'utf8');
const N='#0b2750',P='#d5e4f5',M='#9fbee0';
export const O='<path d="M569.6 94.2A150 150 0 1 0 364.4 298.2" stroke-linecap="butt"/>';
export const S='<path d="M633 280H452a87.5 87.5 0 0 0 0 175h95a87.5 87.5 0 0 1 0 175H367"/>';
export const EE='<path d="M805 105H625a85 87.5 0 0 0 0 175h61M625 105a85 85 0 0 0-85 85v177.500a85 87.5 0 0 0 85 87.500H805M686 280H625a85 87.5 0 0 0-85 87.500"/>';
const trace=h=>h.replace(/<path /g,'<path class="trait" pathLength="1" ');
const tr='fill="none" stroke="currentColor" stroke-width="36" stroke-linecap="round"';
const ico=(id,d)=>`<symbol id="i-${id}" viewBox="0 0 48 48"><g fill="none" stroke="#0b2039" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`;
export const defs=`<svg class="defs" aria-hidden="true" focusable="false">
<symbol id="marque" viewBox="268 0 558 650"><g ${tr}>${trace(O+S+EE)}</g></symbol>
<symbol id="mot" viewBox="0 0 775 108"><path fill="currentColor" fill-rule="evenodd" d="${mot}"/></symbol>
<symbol id="o-copieur" viewBox="0 0 200 200">
 <rect x="22" y="189" width="160" height="8" rx="4" fill="${N}" opacity=".28"/>
 <rect x="42" y="180" width="20" height="14" rx="5" fill="${N}"/><rect x="140" y="180" width="20" height="14" rx="5" fill="${N}"/>
 <path d="M34 40 40 18q1-5 7-5h68l46 14v13z" fill="${P}"/><path d="M96 13h19l46 14v5z" fill="${M}"/>
 <rect x="28" y="38" width="144" height="148" rx="7" fill="#fff"/>
 <path d="M144 38h21q7 0 7 7v134q0 7-7 7h-21z" fill="${P}"/>
 <rect x="28" y="54" width="116" height="44" fill="${N}"/>
 <path class="a-plateau" d="M44 98 58 68h70l-8 30z" fill="#fff"/><path d="M62 76h42M59 83h30" stroke="var(--ac)" stroke-width="5" stroke-linecap="round"/>
 <path d="M28 98h116v6H28z" fill="${M}"/>
 <rect x="118" y="44" width="48" height="29" rx="4" fill="${N}"/><rect x="123" y="49" width="16" height="8" rx="2" fill="var(--ac)"/><rect x="142" y="49" width="19" height="8" rx="2" fill="${M}"/><rect x="123" y="60" width="38" height="8" rx="2" fill="${M}"/>
 <path d="M28 132h144M28 159h144" stroke="${M}" stroke-width="2.500"/>
 <g fill="${N}"><rect x="76" y="136" width="36" height="7" rx="3.500"/><rect x="76" y="163" width="36" height="7" rx="3.500"/></g>
 <circle cx="42" cy="117" r="4" fill="var(--ac)"/>
</symbol>
<symbol id="o-telephone" viewBox="0 0 200 200">
 <path d="M18 178h168v8q0 5-6 5H24q-6 0-6-5z" fill="${N}" opacity=".28"/>
 <path d="M22 172 46 56q2-9 11-9h111q9 0 10 9l12 114q1 13-11 13H31q-12 0-9-11z" fill="#fff"/>
 <path d="M22 172q-3 11 9 11h148q12 0 11-13z" fill="${P}"/>
 <path d="M72 62h92l4 50H64z" fill="${N}"/>
 <path d="M82 74h44" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M80 87h70" stroke="var(--ac)" stroke-width="8" stroke-linecap="round"/><path d="M79 100h52" stroke="${M}" stroke-width="6" stroke-linecap="round"/>
 <g fill="${M}">${[0,1,2,3].flatMap(r=>[0,1,2].map(c=>`<rect x="${68+c*21-r*2}" y="${121+r*13}" width="15" height="8" rx="4"/>`)).join('')}</g>
 <circle cx="156" cy="145" r="17" fill="${P}"/><circle cx="156" cy="145" r="7" fill="var(--ac)"/>
 <g class="a-combine"><g transform="rotate(11 40 110)"><rect x="24" y="30" width="33" height="146" rx="16" fill="${N}"/><path d="M33 48v104" stroke="#3f689c" stroke-width="5" stroke-linecap="round"/></g></g>
</symbol>
<symbol id="o-serveur" viewBox="0 0 200 200">
 <rect x="26" y="189" width="150" height="8" rx="4" fill="${N}" opacity=".28"/>
 <rect x="28" y="6" width="144" height="186" rx="10" fill="#fff"/><path d="M152 6h10q10 0 10 10v166q0 10-10 10h-10z" fill="${P}"/>
 <rect x="40" y="18" width="112" height="162" rx="3" fill="${N}"/>
 ${[0,1,2,3,4].map(i=>i==2?`<g class="a-tiroir"><path d="M34 ${24+i*31}h124v25H34z" fill="var(--ac)"/><path d="M44 ${36.5+i*31}h46" stroke="${N}" stroke-width="5" stroke-linecap="round"/><circle cx="128" cy="${36.5+i*31}" r="4" fill="${N}"/><circle cx="143" cy="${36.5+i*31}" r="4" fill="#fff"/></g>`:`<rect x="46" y="${24+i*31}" width="100" height="25" rx="3" fill="#2a5796"/><path d="M56 ${32+i*31}v9M64 ${32+i*31}v9M72 ${32+i*31}v9M80 ${32+i*31}v9" stroke="${M}" stroke-width="3" stroke-linecap="round"/><circle cx="122" cy="${36.5+i*31}" r="4" fill="${M}"/><circle cx="135" cy="${36.5+i*31}" r="4" fill="var(--ac)" class="led" style="animation-delay:-${i*.37}s"/>`).join('')}
</symbol>
<symbol id="o-dossier" viewBox="0 0 200 200">
 <rect x="20" y="188" width="160" height="8" rx="4" fill="${N}" opacity=".28"/>
 <path d="M16 56q0-10 10-10h48l16 16h84q10 0 10 10v108H16z" fill="${M}"/>
 <g class="a-doc1"><g transform="rotate(-7 80 80)"><rect x="42" y="16" width="84" height="110" rx="4" fill="#fff"/><path d="M54 34h40M54 47h58M54 60h58" stroke="${M}" stroke-width="5" stroke-linecap="round"/></g></g>
 <g class="a-doc2"><g transform="rotate(6 130 80)"><rect x="92" y="24" width="78" height="104" rx="4" fill="${P}"/><rect x="103" y="36" width="26" height="13" rx="3" fill="var(--ac)"/><path d="M104 62h54M104 74h40" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></g>
 <path d="M8 98q-1-10 9-10h166q10 0 9 10l-8 82q-1 10-11 10H27q-10 0-11-10z" fill="#fff"/><path d="M14.500 166h171l-1.500 14q-1 10-11 10H27q-10 0-11-10z" fill="${P}"/>
 <g class="a-loupe"><circle cx="96" cy="132" r="19" fill="var(--ac)" stroke="${N}" stroke-width="8"/><path d="m111 147 15 15" stroke="${N}" stroke-width="11" stroke-linecap="round"/></g>
</symbol>
<symbol id="o-ecrans" viewBox="0 0 330 200">
 <path d="M44 28q0-8 8-8h136q8 0 8 8v92H44z" fill="${N}"/><rect x="54" y="30" width="132" height="82" fill="#fff"/><path d="M26 120h188l10 14q2 6-6 6H22q-8 0-6-6z" fill="${P}"/>
 <path d="M68 48h60M68 62h96M68 76h84" stroke="${M}" stroke-width="6" stroke-linecap="round"/><rect x="128" y="88" width="46" height="15" rx="7" fill="var(--ac)"/>
 <rect x="196" y="58" width="76" height="110" rx="9" fill="${N}"/><rect x="203" y="66" width="62" height="92" fill="#fff"/><path d="M212 82h34M212 95h44" stroke="${M}" stroke-width="6" stroke-linecap="round"/><rect x="212" y="134" width="44" height="14" rx="7" fill="var(--ac)"/>
 <rect x="264" y="102" width="46" height="84" rx="9" fill="${N}" stroke="#fff" stroke-width="4"/><rect x="271" y="112" width="32" height="62" fill="#fff"/><rect x="275" y="154" width="24" height="12" rx="6" fill="var(--ac)"/>
</symbol>
${ico('assist','<path d="M8 28v-4a16 16 0 0 1 32 0v4"/><path d="M8 27v8M40 27v8"/><path d="M40 35q0 7-12 7"/>')}
${ico('ecran','<rect x="5" y="8" width="38" height="25" rx="4"/><path d="M24 33v8M15 41h18"/>')}
${ico('bouclier','<path d="M24 5 8 11v12c0 10 7 16 16 20 9-4 16-10 16-20V11z"/><path d="m17 24 5 5 9-10"/>')}
${ico('mail','<rect x="5" y="10" width="38" height="28" rx="5"/><path d="m8 15 16 12 16-12"/>')}
${ico('fibre','<path d="M5 24h12c10 0 6-14 16-14h10M17 24c10 0 6 14 16 14h10M17 24h26"/>')}
${ico('mobile','<rect x="13" y="4" width="22" height="40" rx="5"/><path d="M22 36h4"/>')}
${ico('combine','<path d="M9 6h8l4 11-6 4c2 5 6 10 12 12l4-6 11 4v8c0 3-3 4-5 4C20 41 7 26 5 11c0-3 2-5 4-5z"/>')}
${ico('nuage','<path d="M14 38a9 9 0 0 1-1-18 12 12 0 0 1 23-1 10 10 0 0 1-1 19z"/>')}
${ico('bureau','<path d="M8 43V9q0-4 4-4h14q4 0 4 4v34M30 20h6q4 0 4 4v19M4 43h40M16 15h6M16 24h6M16 33h6"/>')}
</svg>`;
export const use=(id,vb='0 0 200 200',c='')=>`<svg viewBox="${vb}" class="${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
export const icone=id=>`<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${id}"/></svg>`;
export const lettre=k=>{const g=(l,p)=>`<g stroke="${l==k?'#164785':'#b9cbe0'}">${p}</g>`;const all=[['O',O],['S',S],['E',EE]].sort((a,b)=>(a[0]==k)-(b[0]==k));
 return `<svg viewBox="268 0 558 650" aria-hidden="true"><g fill="none" stroke-width="36" stroke-linecap="round">${all.map(a=>g(...a)).join('')}</g></svg>`};
const dedans=id=>defs.match(new RegExp(`<symbol id="${id}"[^>]*>([\\s\\S]*?)</symbol>`))[1];
// Le « monde » de l'accueil : la caméra (src/mouvement.js) se déplace dedans en changeant le viewBox.
export const monde=L=>{
 const c=[['impression','Impression','imp','M805 105H1075','o-copieur',968,2,832,75],
  ['telecom','Télécom','tel','M686 280H880','o-telephone',776,185,700,250],
  ['informatique','Informatique','inf','M805 455H1075','o-serveur',968,352,814,425],
  ['dematerialisation','Dématérialisation','dem','M367 630H335a45 45 0 0 0 0 90H880','o-dossier',770,612,440,690]];
 const feuille=i=>`<g class="tirage"><rect x="-24" y="-34" width="48" height="68" rx="2.500" fill="#fff"/><rect x="-17" y="-26" width="${[18,34,24][i]}" height="${[7,18,7][i]}" rx="2" fill="#164785"/><path d="M-15 ${[-10,2,-10][i]}h30M-15 ${[-2,10,-2][i]}h30M-15 ${[6,18,6][i]}h${[18,22,30][i]}" stroke="#9fbee0" stroke-width="3" stroke-linecap="round"/></g>`;
 return `<svg class="monde" viewBox="250 -4 940 834" role="group" aria-label="Le logo OSE relié à ses quatre métiers">
 ${[['imp',105,820],['tel',280,700],['inf',455,820],['dem',720,340]].map(r=>`<path class="rallonge" d="M-3000 ${r[1]}H${r[2]}"/>`).join('')}
 ${c.map(x=>`<path class="cable" data-m="${x[2]}" pathLength="1" d="${x[3]}" stroke="var(--${x[2]})"/>`).join('')}
 <g class="mark" fill="none" stroke="#fff" stroke-width="36" stroke-linecap="round">${trace(O+S+EE)}</g>
 ${c.map(x=>`<path class="flux" d="${x[3]}"/>`).join('')}
 <g class="ondes" fill="none" stroke="#0b2039" stroke-width="5" stroke-linecap="round"><path d="M766 262a46 46 0 0 1 0-62"/><path d="M750 278a70 70 0 0 1 0-94"/><path d="M734 294a94 94 0 0 1 0-126"/></g>
 ${c.map(x=>`<a href="${L(x[0])}" class="${x[2]}" aria-label="${x[1]}"><g class="obj"><g transform="translate(${x[5]} ${x[6]}) scale(1.03)">${dedans(x[4])}</g></g><text x="${x[7]}" y="${x[8]}">${x[1]}</text></a>`).join('')}
 <g class="tirages" aria-hidden="true">${[0,1,2].map(feuille).join('')}</g>
 </svg>`};
// Scènes des pages métier
export const plan=`<svg class="feuille" viewBox="0 0 210 297" aria-hidden="true"><rect width="210" height="297" fill="#fff"/>
<g class="c0"><rect x="22" y="24" width="46" height="16" rx="3" fill="#ff7387"/><path d="M22 74h110M22 100h166M22 114h166M22 128h150M22 154h166M22 168h166M22 182h90M22 222h60" stroke="#9fbee0" stroke-width="6" stroke-linecap="round"/><path d="M130 254c8-18 14-18 12 0s10-14 18-8 10 4 18-2" fill="none" stroke="#164785" stroke-width="4" stroke-linecap="round"/></g>
<g class="c1"><rect width="210" height="150" fill="#ff7387"/><circle cx="150" cy="74" r="44" fill="#ffc845"/><path d="M0 150 60 78l44 48 28-30 78 54z" fill="#164785"/><rect x="18" y="172" width="120" height="16" rx="4" fill="#0b2039"/><path d="M20 210h78M20 224h78M20 238h60M116 210h74M116 224h74M116 238h50" stroke="#9fbee0" stroke-width="6" stroke-linecap="round"/></g>
<g class="c2" fill="none" stroke="#164785" stroke-linecap="square"><path d="M20 24h170v196H20z" stroke-width="4.500"/><path d="M20 104h62M106 104h84M96 24v44M96 92v12M126 104v52M126 180v40M20 160h44M88 160h38" stroke-width="3.500"/><path d="M82 104a24 24 0 0 1 24-24M126 156a24 24 0 0 1 24 24M64 160a24 24 0 0 0 24 24" stroke-width="1"/><path d="M34 38h34v22H34zM150 36h28v44h-28zM34 176h20v30H34zM146 196h34v12h-34z" stroke-width="1.200"/><path d="M20 234h170M20 230v8M96 230v8M190 230v8" stroke-width="1"/><path d="M20 256h70v22H20zM120 262h70M120 272h50" stroke-width="1.500"/></g></svg>`;
export const cuivre2=`<svg class="fils" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-linecap="round">
${[0,1,2,3,4].map(i=>`<path class="cu" pathLength="1" d="M-40 ${60+i*22}C200 ${60+i*22} 260 ${148-i*22} 480 ${148-i*22}S800 ${60+i*22} 940 ${60+i*22}S1120 ${148-i*22} 1260 ${148-i*22}" stroke="${i%2?'#c9763d':'#e09a63'}" stroke-width="13"/>`).join('')}
${[0,1,2].map(i=>`<path class="fi" pathLength="1" d="M-40 ${262+i*50}H420a40 40 0 0 ${i%2?1:0} 40 ${i%2?25:-25}V${262+i*50+(i%2?25:-25)}H1260" stroke="${['#ffc845','#fff','#ffc845'][i]}" stroke-width="16"/><path class="lu" d="M-40 ${262+i*50}H420a40 40 0 0 ${i%2?1:0} 40 ${i%2?25:-25}V${262+i*50+(i%2?25:-25)}H1260" stroke="#0b2750" stroke-width="5"/>`).join('')}</g></svg>`;
export const rack=l=>`<div class="rack" aria-hidden="true">${l.map((k,i)=>`<div class="bloc" style="--i:${i}"><i class="dessus"></i><i class="cote"></i><i class="face">${icone(k)}<b></b><b></b><b></b><b></b><u></u><u></u></i></div>`).join('')}</div>`;
export const sigle=`<svg class="sigle" viewBox="250 -20 594 690" aria-hidden="true"><g fill="none" stroke="#dbe6f3" stroke-width="36" stroke-linecap="round">${O}${S}${EE}</g><g fill="none" stroke="#164785" stroke-width="36" stroke-linecap="round">${trace(O).replace('<path ','<path data-l="0" ')}${trace(S).replace('<path ','<path data-l="1" ')}${trace(EE).replace('<path ','<path data-l="2" ')}</g></svg>`;
