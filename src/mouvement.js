// Animations pilotées par le défilement.
// Chaque section [data-scene] reçoit sa progression p, de 0 (début) à 1 (fin), adoucie image par image.
if (document.documentElement.classList.contains('anim')) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const part = (p, a, b) => borne((p - a) / (b - a));                 // avancement de p entre a et b
  const doux = t => t * t * t * (t * (6 * t - 15) + 10);
  const mix = (a, b, t) => a + (b - a) * t;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const melange = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t)))})`; };
  const portrait = () => innerWidth < innerHeight * 1.1;

  // Affiche un texte entre a et b, avec un fondu de durée f
  const texte = (el, p, a, b, f = .035) => {
    const v = Math.min(a <= 0 ? 1 : part(p, a - f, a), b >= 1 ? 1 : 1 - part(p, b, b + f));
    el.style.opacity = v;
    el.style.visibility = v < .02 ? 'hidden' : '';
    el.style.transform = `translateY(${(1 - v) * (p < (a + b) / 2 ? 60 : -60)}px)`;
  };

  // Découpe un texte en mots
  $$('[data-mots]').forEach(t => {
    let n = 0;
    const couper = noeud => [...noeud.childNodes].forEach(c => {
      if (c.nodeType === 1) return couper(c);
      c.replaceWith(...c.textContent.split(/( +)/).filter(Boolean).map(m => {
        if (!m.trim()) return m;
        const s = document.createElement('span'); s.className = 'mot'; s.style.setProperty('--n', n++); s.textContent = m; return s;
      }));
    });
    couper(t);
  });

  const scenes = {
    // Accueil : une caméra se promène dans le dessin du logo
    voyage(sec) {
      const ecran = $('.ecran', sec), svg = $('.monde', sec), et = $$('.etape', sec), haut = $('.haut'), rep = $$('.reperes button', sec);
      const cables = Object.fromEntries($$('.cable', svg).map(c => [c.dataset.m, c]));
      const m = { feuilles: $$('.tirage', svg), combine: $('.a-combine', svg), tiroir: $('.a-tiroir', svg), d1: $('.a-doc1', svg), d2: $('.a-doc2', svg), loupe: $('.a-loupe', svg) };
      const liens = $$('a', svg), marque = $('.mark', svg), flux = $$('.flux', svg), ral = $$('.rallonge', svg);
      const B = '#164785', I = '#0b2039';
      const cibles = [[720, 413, 940, 834], [1071, 105, 206, 206], [872, 288, 226, 206], [1071, 455, 206, 206], [873, 712, 206, 206], [720, 413, 940, 834]];
      const fonds = [B, '#ff7387', '#ffc845', '#63c5ff', '#5bd8ac', B], noms = ['imp', 'tel', 'inf', 'dem'], coul = { imp: fonds[1], tel: fonds[2], inf: fonds[3], dem: fonds[4] };
      // instants d'arrivée et de départ de la caméra sur chaque étape
      const T = [[0, .04], [.15, .25], [.34, .43], [.52, .61], [.7, .79], [.87, .91]];
      const zone = i => portrait()
        ? (i === 0 ? [.04, .57, .92, .36] : i === 5 ? [.03, .36, .94, .5] : [.12, .5, .76, .38])
        : (i === 0 || i === 5 ? [.42, .13, .55, .8] : [.53, .27, .38, .62]);
      const vue = i => {
        const W = ecran.clientWidth, H = ecran.clientHeight, [zx, zy, zw, zh] = zone(i), [cx, cy, w, h] = cibles[i], k = Math.min(zw * W / w, zh * H / h);
        return { k, x: cx - (zx + zw / 2 - .5) * W / k, y: cy - (zy + zh / 2 - .5) * H / k };
      };
      const aller = (a, b, t, recul) => {
        const k = Math.exp(mix(Math.log(a.k), Math.log(b.k), t));
        const u = Math.abs(a.k - b.k) / a.k < .02 ? t : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
        return { k: k * (1 - recul * Math.sin(Math.PI * t)), x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) };
      };
      rep.forEach((b, i) => b.addEventListener('click', () => { const r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (T[i + 1][0] + .035) * (sec.offsetHeight - innerHeight), behavior: 'smooth' }); }));
      return (p, brut) => {
        const W = ecran.clientWidth, H = ecran.clientHeight;
        let i = 0; while (i < 5 && p >= T[i + 1][0]) i++;
        const t = i < 5 ? doux(part(p, T[i][1], T[i + 1][0])) : 0;
        let c = i < 5 ? aller(vue(i), vue(i + 1), t, i && i < 4 ? .42 : 0) : vue(5);
        const plongee = part(p, .915, .99);
        if (i === 5 && plongee) c = aller(vue(5), { k: Math.max(W, H) / 22, x: 540, y: 280 }, plongee * plongee * (3 - 2 * plongee), 0);
        svg.setAttribute('viewBox', [c.x - W / c.k / 2, c.y - H / c.k / 2, W / c.k, H / c.k].map(v => v.toFixed(2)).join(' '));
        const poids = j => j === i ? 1 - t : j === i + 1 ? t : 0;
        const plein = plongee > .82;
        ecran.style.setProperty('--fond', i < 5 ? melange(fonds[i], fonds[i + 1], t) : plein ? melange(B, '#ffffff', part(plongee, .82, 1)) : B);
        const sombre = poids(1) + poids(2) + poids(3) + poids(4) > .5 || plein, enc = sombre ? I : '#fff';
        ecran.style.setProperty('--c', enc); haut.style.setProperty('--c', enc);
        // à l'arrêt sur un appareil, le reste du dessin s'efface
        const seul = i && i < 5 || i === 0 ? Math.max(poids(1), poids(2), poids(3), poids(4)) : 0, reste = 1 - part(seul, .55, 1);
        marque.style.opacity = reste;
        noms.forEach((n, j) => {
          const w = poids(j + 1), o = Math.max(reste, part(w, .55, 1));
          cables[n].style.stroke = melange(coul[n], B, w);
          cables[n].style.opacity = o; flux[j].style.opacity = o; liens[j].style.opacity = o; ral[j].style.opacity = part(w, .6, 1);
        });
        svg.style.setProperty('--noms', borne(1 - p / .05));
        svg.style.setProperty('--ondes', poids(2) > .8 ? 1 : 0);
        T.forEach(([a, b], j) => texte(et[j], p, j ? a - .02 : 0, j === 5 ? .925 : j ? b : .02));
        rep.forEach((b, j) => poids(j + 1) > .5 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
        // les appareils s'animent pendant que la caméra s'arrête dessus
        const q = j => part(p, T[j][0] - .03, T[j][1] + .01);
        [[996, 34, -13], [1006, 150, 9], [1150, 22, 11]].forEach(([x, y, r], n) => {
          const s = doux(part(q(1), .1 + n * .2, .55 + n * .2)), rentre = 1 - part(p, T[1][1] + .02, T[1][1] + .06);
          m.feuilles[n].style.opacity = s > .01 ? rentre : 0;
          m.feuilles[n].style.transform = `translate(${mix(1062, x, s)}px,${mix(82, y, s) - Math.sin(Math.PI * s) * 26}px) rotate(${r * s}deg) scale(${mix(.35, 1, s)})`;
        });
        const d = Math.sin(Math.PI * borne(q(2)) * .5) * poids(2);
        m.combine.style.transform = `translate(${-12 * d}px,${-24 * d}px) rotate(${-9 * d}deg)`;
        m.tiroir.style.transform = `translateX(${-26 * Math.sin(Math.PI * q(3)) * poids(3)}px)`;
        const e = Math.sin(Math.PI * q(4)) * poids(4);
        m.d1.style.transform = `translateY(${-24 * e}px) rotate(${-4 * e}deg)`; m.d2.style.transform = `translateY(${-14 * e}px) rotate(${5 * e}deg)`;
        m.loupe.style.transform = `translate(${Math.sin(q(4) * 9) * 26 * poids(4)}px,${(Math.cos(q(4) * 9) - 1) * 6 * poids(4)}px)`;
        haut.classList.toggle('sur', sec.getBoundingClientRect().bottom > innerHeight * .5 && brut < 1);
      };
    },

    // Le compteur monte jusqu'à 3 h 26
    duree(sec) {
      const h = $('[data-heure]', sec);
      return p => {
        const t = 1 - Math.pow(1 - part(p, .06, .78), 2.2), min = Math.round(206 * t);
        h.textContent = `${Math.floor(min / 60)}\u00a0h\u00a0${String(min % 60).padStart(2, '0')}`;
        sec.style.setProperty('--p', t);
      };
    },

    // Les mots s'allument un par un
    phrase(sec) {
      const mots = $$('.mot', sec), b = $('.btn', sec);
      return p => {
        mots.forEach((m, i) => { m.style.opacity = .13 + .87 * part(p * 1.22 * mots.length, i, i + 1.4); });
        const v = doux(part(p, .84, .95)); b.style.opacity = v; b.style.visibility = v < .02 ? 'hidden' : ''; b.style.transform = `scale(${mix(.6, 1, v)})`;
      };
    },

    // Impression : A4, A3, A0 à la même échelle, puis la feuille remplit l'écran
    formats(sec) {
      const f = $('.feuille', sec), et = $$('.etape', sec), c = [0, 1, 2].map(i => $('.c' + i, f));
      return p => {
        const a = doux(part(p, .2, .34)), b = doux(part(p, .5, .7)), z = part(p, .88, 1);
        const taille = mix(mix(.25, .3536, a), 1, b);
        f.style.transform = `translateY(${z * 14}svh) scale(${taille * (1 + z * z * 5)}) rotate(${(1 - part(p, 0, .1)) * -8 + Math.sin(Math.PI * a) * 5 + Math.sin(Math.PI * b) * -4}deg)`;
        const w = [1 - a, a * (1 - b), b * (1 - part(p, .86, .93))];
        c.forEach((g, i) => { g.style.opacity = w[i]; });
        texte(et[0], p, 0, .22); texte(et[1], p, .32, .52); texte(et[2], p, .66, .87);
      };
    },

    // Télécom : le cuivre se retire, la fibre arrive
    cuivre(sec) {
      const cu = $$('.cu', sec), fi = $$('.fi', sec), lu = $$('.lu', sec), an = $('.annee', sec), et = $$('.etape', sec);
      return p => {
        cu.forEach((l, i) => { l.style.strokeDashoffset = -1.001 * doux(part(p, .12 + i * .09, .34 + i * .09)); });
        fi.forEach((l, i) => { const t = doux(part(p, .42 + i * .1, .68 + i * .1)); l.style.strokeDashoffset = 1.001 * (1 - t); l.style.opacity = t > .001 ? 1 : 0; lu[i].style.opacity = part(t, .96, 1); });
        an.textContent = Math.round(mix(2026, 2030, part(p, .1, .74)));
        texte(et[0], p, 0, .44); texte(et[1], p, .56, 1);
      };
    },

    // Informatique : la baie s'ouvre bloc par bloc
    rack(sec) {
      const r = $('.rack', sec), bl = $$('.bloc', sec), et = $$('.etape', sec), S = [.2, .37, .54, .71, .88];
      return p => {
        const ouvre = doux(part(p, .08, .2)) * (1 - doux(part(p, .9, .99)));
        r.style.transform = `rotateX(-24deg) rotateY(${mix(-62, -26, p)}deg)`;
        bl.forEach((b, i) => {
          const v = Math.min(doux(part(p, S[i] - .03, S[i] + .04)), 1 - doux(part(p, S[i + 1] - .05, S[i + 1])));
          b.style.transform = `translateY(calc(var(--ep) * ${(i - 1.5) * mix(1.06, 1.75, ouvre)})) translateZ(calc(var(--l) * ${.42 * v}))`;
          b.classList.toggle('actif', v > .5);
          texte(et[i + 1], p, S[i], S[i + 1] - .06);
        });
        texte(et[0], p, 0, .12);
      };
    },

    // Dématérialisation : les feuilles volantes rentrent dans le dossier
    papiers(sec) {
      const vol = $('.vol', sec), dos = $('.classeur', sec), et = $$('.etape', sec), n = innerWidth < 700 ? 16 : 28;
      let g = 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
      const f = Array.from({ length: n }, (_, i) => {
        const el = document.createElement('i'), a = i / n * Math.PI * 2 * 3.2, d = .78 + h() * .3, debout = portrait();
        el.style.setProperty('--k', ['#ff7387', '#ffc845', '#63c5ff', '#5bd8ac', '#164785'][i % 5]); vol.append(el);
        return { el, x: debout ? h() * 1.05 - .52 : Math.cos(a) * d * .54, y: debout ? h() * .62 - .13 : Math.sin(a) * d * .5 + .02, z: h() * 380 - 260, rx: h() * 80 - 40, ry: h() * 100 - 50, rz: h() * 120 - 60, t: h() };
      });
      return p => {
        const W = vol.clientWidth, H = vol.clientHeight;
        f.forEach(o => {
          const s = doux(part(p, .16 + o.t * .38, .4 + o.t * .38)), l = 1 - s, flotte = Math.sin(p * 14 + o.t * 9) * 16 * l;
          o.el.style.transform = `translate3d(${o.x * W * l}px,${mix(o.y * H, H * .3, s) + flotte - Math.sin(Math.PI * s) * H * .16}px,${o.z * l}px) rotateX(${o.rx * l}deg) rotateY(${(o.ry + p * 90) * l}deg) rotateZ(${o.rz * l}deg) scale(${mix(1, .62, s)})`;
          o.el.style.opacity = 1 - part(s, .93, 1);
        });
        const avale = f.reduce((a, o) => a + Math.max(0, 1 - Math.abs(p - (.4 + o.t * .38)) / .012), 0);
        dos.style.transform = `translateY(${(1 - doux(part(p, .02, .2))) * 90}%) scale(${1 + borne(avale, 0, 1.5) * .02})`;
        texte(et[0], p, 0, .3); texte(et[1], p, .7, 1);
      };
    },

    // Qui sommes-nous : O, S, E se tracent l'un après l'autre
    sigle(sec) {
      const l = $$('.trait', sec), et = $$('.etape', sec);
      return p => [0, 1, 2].forEach(i => {
        l[i].style.setProperty('--p', doux(part(p, .02 + i * .32, .24 + i * .32)));
        texte(et[i], p, i ? .08 + i * .32 : 0, i === 2 ? 1 : .31 + i * .32);
      });
    }
  };

  const liste = $$('[data-scene]').map(el => ({ el, jouer: scenes[el.dataset.scene](el), p: -1 }));
  const vues = $$('[data-p]').map(el => ({ el, p: -1 }));
  const lignes = $$('[data-lignes] li');
  let enCours = 0, avant = 0;
  const image = t => {
    const dt = Math.min(50, t - avant || 16), k = 1 - Math.exp(-dt / 95), H = innerHeight; avant = t; let encore = false;
    const suivre = (o, but, f) => {
      if (o.p < 0) o.p = but; else o.p += (but - o.p) * k;
      if (Math.abs(but - o.p) < .0004) o.p = but; else encore = true;
      if (o.p !== o.fait) { o.fait = o.p; f(o.p, but); }
    };
    for (const s of liste) {
      const r = s.el.getBoundingClientRect(); if (!r.height) { s.p = -1; s.fait = undefined; continue; }
      const but = borne(-r.top / (r.height - H));
      if (r.bottom < -H || r.top > 2 * H) { s.p = but; if (s.fait !== but) { s.fait = but; s.jouer(but, but); } continue; }
      suivre(s, but, s.jouer);
    }
    for (const v of vues) {
      const r = v.el.getBoundingClientRect(); if (!r.height) { v.p = -1; continue; }
      suivre(v, borne((H * .98 - r.top) / Math.min(H * .55, r.height + H * .25)), p => v.el.style.setProperty('--p', p.toFixed(4)));
    }
    for (const l of lignes) { const r = l.getBoundingClientRect(); if (r.height) l.style.setProperty('--v', borne((H * .82 - r.top) / (H * .22)).toFixed(3)); }
    if (!liste.some(s => s.el.dataset.scene === 'voyage' && s.el.offsetHeight)) $('.haut').classList.remove('sur');
    enCours = encore ? requestAnimationFrame(image) : 0;
  };
  const relancer = () => { if (!enCours) { avant = performance.now(); enCours = requestAnimationFrame(image); } };
  const refaire = () => { liste.forEach(s => { s.fait = undefined; }); vues.forEach(v => { v.fait = undefined; }); relancer(); };
  addEventListener('scroll', relancer, { passive: true });
  addEventListener('resize', refaire); addEventListener('page', refaire); addEventListener('load', refaire);
  refaire();
}
