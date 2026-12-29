// Génère le site dans public/  →  node build.mjs
// Avec --apercu, génère aussi apercu/ : le même site en une seule page, pour la démonstration.
import {mkdirSync,writeFileSync,copyFileSync,cpSync,rmSync,readFileSync} from 'node:fs';
import {pages,TEL,MAIL} from './src/pages.mjs';
import {defs} from './src/svg.mjs';
const SITE='https://www.ose-solutions.fr',an=new Date().getFullYear();
const logo=h=>`<a class="logo" href="${h}" aria-label="OSE Solutions, accueil"><svg viewBox="0 0 558 650" aria-hidden="true"><use href="#marque"/></svg><svg viewBox="0 0 775 108" aria-hidden="true"><use href="#mot"/></svg></a>`;
const g=s=>pages.find(p=>p.slug==s);
const lien=(L,p,ici)=>`<a class="${p.cls||'simple'}" href="${L(p.slug)}" data-lien="${p.slug}"${p.slug==ici?' aria-current="page"':''}>${p.nom}</a>`;
const haut=(L,ici)=>`<a class="skip" href="#contenu">Aller au contenu</a>${defs}<header class="haut"><div class="cadre">${logo(L(''))}<button class="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button><nav class="menu" id="menu" aria-label="Navigation principale">${['impression','telecom','informatique','dematerialisation','videosurveillance','qui-sommes-nous','recrutement'].map(s=>lien(L,g(s),ici)).join('')}<a class="btn" href="${L('contact')}">Contact</a></nav></div></header>`;
const bas=L=>`<footer><div class="cadre"><div class="cols"><div>${logo(L(''))}</div><nav aria-label="Solutions"><h2>Solutions</h2><ul>${['impression','telecom','informatique','dematerialisation','videosurveillance'].map(s=>`<li><a href="${L(s)}">${g(s).nom}</a></li>`).join('')}</ul></nav><nav aria-label="Entreprise"><h2>Entreprise</h2><ul>${['qui-sommes-nous','recrutement','contact','mentions-legales'].map(s=>`<li><a href="${L(s)}">${g(s).nom}</a></li>`).join('')}</ul></nav><div><h2>Nous joindre</h2><address><a href="tel:+33143581212">${TEL}</a><br><a href="mailto:${MAIL}">${MAIL}</a><br>114-116 avenue Gabriel Péri<br>93400 Saint-Ouen</address></div></div><p class="bas">© ${an} OSE Solutions</p></div></footer>`;
const ld=JSON.stringify({'@context':'https://schema.org','@type':'LocalBusiness',name:'OSE Solutions',url:SITE+'/',telephone:'+33143581212',email:MAIL,address:{'@type':'PostalAddress',streetAddress:'114-116 avenue Gabriel Péri',postalCode:'93400',addressLocality:'Saint-Ouen',addressCountry:'FR'}});
const ecrire=(f,t)=>{mkdirSync(f.replace(/\/[^/]*$/,''),{recursive:true});writeFileSync(f,t)};
const typo=h=>h.replace(/>[^<]+/g,t=>t.replace(/ ([:;?!»%€])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (h|k€)(?= |$|\.|,)/g,'$1\u00a0$2'));
const doc=(b,p,L,corps,url,plus='')=>`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.titre}</title>
<meta name="description" content="${p.desc}">
${url?`<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:title" content="${p.titre}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${url}">`:''}
<meta name="theme-color" content="#164785">
<link rel="icon" href="${b}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${b}assets/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}assets/style.css">
<script>{let f;try{f=localStorage.anim}catch{}const d=document.documentElement,r=matchMedia('(prefers-reduced-motion:reduce)').matches;if(innerHeight>=460&&(!r||f==='1'))d.classList.add('anim');if(r&&f!=='1')d.classList.add('calme')}</script>
${plus}</head>
<body>
${haut(L,p.slug)}
<main id="contenu">${typo(corps.replaceAll('@/',b+'assets/'))}</main>
${bas(L)}
<button class="activer" type="button">Activer les animations</button>
<script src="${b}assets/app.js" defer></script>
<script src="${b}assets/mouvement.js" defer></script>
</body>
</html>
`;
for(const p of pages){
  const b=p.slug?'../':'./',L=s=>s?`${b}${s}/`:b;
  ecrire(`public/${p.slug?p.slug+'/':''}index.html`,doc(b,p,L,p.corps(L),`${SITE}/${p.slug?p.slug+'/':''}`,p.slug?'':`<script type="application/ld+json">${ld}</script>\n`));
}
const p404={slug:'404',titre:'Page introuvable | OSE Solutions',desc:'Cette page n’existe pas ou a changé d’adresse.'},L4=s=>s?`/${s}/`:'/';
ecrire('public/404.html',doc('/',p404,L4,`<section class="bande bleu"><div class="cadre"><h1>Cette page n’est pas branchée</h1><p class="intro" style="margin-top:22px">L’adresse a changé ou contient une erreur. Repartez de l’accueil, ou appelez-nous au ${TEL}.</p><div class="actions"><a class="btn" href="/">Revenir à l’accueil</a></div></div></section>`));
copyFileSync('src/style.css','public/assets/style.css');copyFileSync('src/app.js','public/assets/app.js');copyFileSync('src/mouvement.js','public/assets/mouvement.js');
ecrire('public/assets/favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#164785"/><svg x="9" y="6" width="46" height="52" viewBox="268 0 558 650"><g fill="none" stroke="#fff" stroke-width="48" stroke-linecap="round">'+defs.match(/<symbol id="marque"[^>]*><g[^>]*>(.*?)<\/g>/)[1]+'</g></svg></svg>');
ecrire('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p=>`<url><loc>${SITE}/${p.slug?p.slug+'/':''}</loc></url>`).join('\n')}\n</urlset>\n`);
ecrire('public/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
ecrire('public/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n');

if(process.argv.includes('--apercu')){
  rmSync('apercu',{recursive:true,force:true});cpSync('public/assets','apercu/assets',{recursive:true});
  const id=s=>s||'accueil',L=s=>'#'+id(s),h=pages[0];
  const corps=pages.map(p=>`<div data-page="${id(p.slug)}" data-titre="${p.titre}"${p.slug?' hidden':''}>${p.corps(L)}</div>`).join('');
  let t=doc('./',{...h,titre:'Site OSE Solutions'},L,corps,'','<meta name="claude:search" content="Site vitrine complet d’OSE Solutions, entreprise de bureautique à Saint-Ouen : accueil, impression, télécom, informatique, dématérialisation, vidéosurveillance, équipe, recrutement, contact et mentions légales. Un grand logo blanc sur fond bleu relie par des câbles colorés un copieur, un téléphone, un serveur et un dossier. En défilant, une caméra suit ces câbles jusqu’à chaque appareil, avec des scènes animées sur chaque page. On navigue par le menu, on essaie une recherche de documents et on remplit un formulaire.">\n');
  const vue=`<script>{const w=()=>{const k=location.hash.slice(1),ps=[...document.querySelectorAll('[data-page]')];if(k==='contenu')return;const p=ps.find(x=>x.dataset.page===k)||ps[0];ps.forEach(x=>x.hidden=x!==p);document.querySelectorAll('.menu [data-lien]').forEach(a=>a.dataset.lien===p.dataset.page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo({top:0,behavior:'instant'});dispatchEvent(new Event('page'))};addEventListener('hashchange',()=>{if(document.startViewTransition&&document.documentElement.classList.contains('anim')){const t=document.startViewTransition(w);for(const k of['ready','finished','updateCallbackDone'])t[k].catch(()=>{})}else w()});w()}</script>`;
  t=t.replace('</body>',vue+readFileSync('/home/claude/hot.html','utf8')+'\n</body>');
  ecrire('apercu/index.html',t);
}
console.log(pages.length+' pages générées');
