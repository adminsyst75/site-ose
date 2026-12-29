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

  // Position de la souris (ou du doigt) et de l'objectif de la caméra, partagée entre les scènes
  const souris = { x: innerWidth * .7, y: innerHeight * .6, t: -1e9, lx: 120, ly: 200, active: () => performance.now() - souris.t < 3500 }, cour = { dessiner() { } };
  for (const n of ['pointermove', 'pointerdown']) addEventListener(n, e => { souris.x = e.clientX; souris.y = e.clientY; souris.t = performance.now(); }, { passive: true });

  const scenes = {
    // Accueil : une caméra se promène dans le dessin du logo
    voyage(sec) {
      const ecran = $('.ecran', sec), svg = $('.monde', sec), et = $$('.etape', sec), haut = $('.haut'), rep = $$('.reperes button', sec);
      const cables = Object.fromEntries($$('.cable', svg).map(c => [c.dataset.m, c]));
      const m = { feuilles: $$('.tirage', svg), combine: $('.a-combine', svg), tiroir: $('.a-tiroir', svg), d1: $('.a-doc1', svg), d2: $('.a-doc2', svg), loupe: $('.a-loupe', svg) };
      const liens = $$('a', svg), marque = $('.mark', svg), anneau = $('.oring', svg), pupille = $('.a-pupille', svg), flux = $$('.flux', svg), ral = $$('.rallonge', svg);
      const reels = $$('.reel', svg), yeux = $$('.yeux circle', svg), objs = $$('.obj', svg);
      et[5].querySelector('.btn').classList.add('clair');
      const B = '#164785', I = '#0b2039';
      const cibles = [[720, 389, 940, 882], [1071, 105, 206, 206], [880, 284, 300, 190], [1071, 455, 350, 210], [873, 712, 206, 206], [439, 112, 410, 340], [720, 389, 940, 882]];
      const fonds = [B, '#ff7387', '#ffc845', '#63c5ff', '#5bd8ac', '#05070d', B], noms = ['imp', 'tel', 'inf', 'dem'], coul = { imp: fonds[1], tel: fonds[2], inf: fonds[3], dem: fonds[4] };
      // instants d'arrivée et de départ de la caméra sur chaque étape
      const T = [[0, .04], [.13, .21], [.285, .36], [.435, .51], [.585, .66], [.735, .81], [.885, .92]];
      const zone = i => portrait()
        ? (i === 0 ? (innerHeight < 780 ? [.04, .63, .92, .31] : [.04, .57, .92, .36]) : i === 6 ? [.03, .36, .94, .5] : [.12, .5, .76, .38])
        : (i === 0 || i === 6 ? [.46, .13, .5, .8] : [.53, .27, .38, .62]);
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
        let i = 0; while (i < 6 && p >= T[i + 1][0]) i++;
        const t = i < 6 ? doux(part(p, T[i][1], T[i + 1][0])) : 0;
        let c = i < 6 ? aller(vue(i), vue(i + 1), t, i && i < 5 ? .42 : 0) : vue(6);
        const plongee = part(p, .925, .99);
        if (i === 6 && plongee) c = aller(vue(6), { k: Math.max(W, H) / 22, x: 540, y: 280 }, plongee * plongee * (3 - 2 * plongee), 0);
        svg.setAttribute('viewBox', [c.x - W / c.k / 2, c.y - H / c.k / 2, W / c.k, H / c.k].map(v => v.toFixed(2)).join(' '));
        const poids = j => j === i ? 1 - t : j === i + 1 ? t : 0;
        const plein = plongee > .82;
        ecran.style.setProperty('--fond', i < 6 ? melange(fonds[i], fonds[i + 1], t) : plein ? melange(B, '#ffffff', part(plongee, .82, 1)) : B);
        const sombre = poids(1) + poids(2) + poids(3) + poids(4) > .5 || plein, enc = sombre ? I : '#fff';
        ecran.style.setProperty('--c', enc); haut.style.setProperty('--c', enc);
        // à l'arrêt sur un appareil, le reste du dessin s'efface
        const seul = Math.max(...[1, 2, 3, 4, 5].map(poids)), reste = 1 - part(seul, .55, 1);
        marque.style.opacity = reste; liens[4].style.opacity = anneau.style.opacity = Math.max(reste, 0); liens[4].style.opacity = Math.max(reste, part(poids(5), .55, 1)); ral.forEach(() => 0);
        reels.forEach(g => { // le dessin devient une vraie photo
          const n = +g.dataset.i, v = doux(part(poids(n + 1), .72, .97)); g.style.opacity = v; g.style.visibility = v ? '' : 'hidden'; objs[n].style.opacity = 1 - part(v, .5, 1);
          if (n === 1) g.style.transform = v > .9 ? `translate(${Math.sin(p * 2600) * 1.1}px,${Math.cos(p * 2100) * .8}px)` : '';
        });
        const allume = part(p, T[5][0] - .02, T[5][1] - .02) * poids(5); yeux.forEach((c, n) => { c.style.opacity = part(allume * yeux.length, n, n + 2); });
        svg.style.setProperty('--viseur', part(poids(5), .85, 1)); if (pupille) pupille.style.transform = `translate(${Math.sin(p * 60) * 24 * poids(5)}px,${Math.cos(p * 43) * 14 * poids(5)}px)`;
        noms.forEach((n, j) => {
          const w = poids(j + 1), o = Math.max(reste, part(w, .55, 1));
          cables[n].style.stroke = melange(coul[n], B, w);
          cables[n].style.opacity = o; flux[j].style.opacity = o; liens[j].style.opacity = o; ral[j].style.opacity = part(w, .6, 1);
        });
        svg.style.setProperty('--noms', borne(1 - p / .05));
        svg.style.setProperty('--ondes', poids(2) > .8 ? 1 : 0);
        T.forEach(([a, b], j) => texte(et[j], p, j ? a - .02 : 0, j === 6 ? .935 : j ? b : .02));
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
      const r = $('.rack', sec), bl = $$('.bloc', sec), et = $$('.etape', sec), S = [.17, .315, .46, .605, .75, .895];
      return p => {
        const ouvre = doux(part(p, .08, .2)) * (1 - doux(part(p, .9, .99)));
        r.style.transform = `rotateX(-24deg) rotateY(${mix(-62, -26, p)}deg)`;
        bl.forEach((b, i) => {
          const v = Math.min(doux(part(p, S[i] - .03, S[i] + .04)), 1 - doux(part(p, S[i + 1] - .05, S[i + 1])));
          b.style.transform = `translateY(calc(var(--ep) * ${(i - 2) * mix(1.06, 1.75, ouvre)})) translateZ(calc(var(--l) * ${.42 * v}))`;
          b.classList.toggle('actif', v > .5);
          texte(et[i + 1], p, S[i], S[i + 1] - .06);
        });
        texte(et[0], p, 0, .12);
      };
    },

    // Informatique : la baie se monte, puis les câbles se branchent un par un
    baie(sec) {
      const ar = $('.armoire', sec), ti = $$('.tiroirs', sec), te = $$('.temoin', sec), fi = $$('.fil', sec), et = $$('.etape', sec);
      return p => {
        ar.style.transform = `translateY(${(1 - doux(part(p, 0, .1))) * 620}px)`;
        ti.forEach((g, i) => { const t = doux(part(p, .08 + i * .026, .17 + i * .026)); g.style.transform = `translateX(${(1 - t) * 460}px)`; g.style.opacity = t; });
        fi.forEach((f, i) => { const t = part(p, .38 + i * .045, .54 + i * .045), v = t * t * (3 - 2 * t); f.style.strokeDashoffset = 1.01 * (1 - v); f.style.opacity = v > .002 ? 1 : 0; te[i].style.fill = v > .985 ? '#1fae7c' : '#9fbee0'; });
        texte(et[0], p, 0, .31); texte(et[1], p, .39, .76); texte(et[2], p, .85, 1);
      };
    },

    // Informatique : les attaques pleuvent, le boîtier Sophos arrive et dresse un mur de feu
    parefeu(sec) {
      const cv = $('canvas', sec), g = cv.getContext('2d'), et = $$('.etape', sec), bo = $('.boitier', sec), vr = $('.vraie', bo);
      const bille = (...c) => { const o = document.createElement('canvas'); o.width = o.height = 64; const x = o.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); c.forEach((k, i) => d.addColorStop(i / (c.length - 1), k)); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return o; };
      const FEU = [bille('rgba(150,220,255,.95)', 'rgba(20,120,255,.55)', 'rgba(0,60,255,0)'), bille('rgba(255,230,170,.95)', 'rgba(255,120,40,.6)', 'rgba(255,60,0,0)'), bille('rgba(255,170,110,.8)', 'rgba(240,60,40,.45)', 'rgba(200,20,20,0)')];
      let P = 0, tourne = 0, pts = [], feu = [], ecl = [], alerte = [], dernier = 0, reste = 0, rf = 0;
      const rond = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      const dessiner = t => {
        const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.height) { tourne = 0; return; }
        const dt = Math.min(.05, (t - dernier) / 1000 || .016); dernier = t;
        const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
        if (cv.width !== Math.round(W * d)) cv.width = Math.round(W * d);
        if (cv.height !== Math.round(H * d)) cv.height = Math.round(H * d);
        g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
        const actif = part(P, .4, .5), lb = bo.offsetWidth, hb = bo.offsetHeight, yb = H * .64 - hb * .28, x0 = W / 2 - lb * .47, x1 = W / 2 + lb * .47, u = Math.max(26, Math.min(W / 26, H / 16));
        const N = W < 700 ? 4 : 6, ew = Math.min(lb / N * .62, H * .15), eh = ew * .6, ye = H * .93 - eh;
        // écrans
        for (let k = 0; k < N; k++) {
          const ex = W / 2 + ((k + .5) / N - .5) * lb * .94 - ew / 2; alerte[k] = Math.max(0, (alerte[k] || 0) - dt * (actif ? 1.6 : .5)); const mal = alerte[k] > .05, z = mal ? Math.sin(t / 20 + k) * 3 * alerte[k] : 0;
          g.fillStyle = '#e8eef7'; rond(ex + z, ye, ew, eh, 7); g.fillRect(ex + ew * .43 + z, ye + eh, ew * .14, eh * .2); rond(ex + ew * .27 + z, ye + eh * 1.17, ew * .46, eh * .09, 4);
          g.fillStyle = mal ? '#ff2f3f' : '#1d6fd6'; rond(ex + ew * .05 + z, ye + eh * .08, ew * .9, eh * .84, 4);
          g.strokeStyle = '#fff'; g.lineWidth = Math.max(3, ew * .05); g.lineCap = g.lineJoin = 'round'; g.beginPath(); const cx = ex + ew / 2 + z, cy = ye + eh / 2, q = eh * .18;
          if (mal) { g.moveTo(cx - q, cy - q); g.lineTo(cx + q, cy + q); g.moveTo(cx + q, cy - q); g.lineTo(cx - q, cy + q); } else { g.moveTo(cx - q * 1.2, cy); g.lineTo(cx - q * .2, cy + q); g.lineTo(cx + q * 1.4, cy - q); } g.stroke();
        }
        // pluie de trafic
        reste += dt * Math.max(13, Math.min(30, W / 44));
        while (reste > 1) { reste--; pts.push({ x: W / 2 + (Math.random() - .5) * lb * .9, y: -40, v: H * (.3 + Math.random() * .24), mal: Math.random() < .66, a: Math.random() * 6 }); }
        pts = pts.filter(o => {
          o.y += o.v * dt; o.a += dt * 3.4;
          if (o.mal && actif > .6 && o.x > x0 && o.x < x1 && o.y > yb - H * .13 && o.y < yb + hb) {
            for (let i = 0; i < 9; i++) ecl.push({ x: o.x, y: o.y, vx: (Math.random() - .5) * 420, vy: -Math.random() * 380, v: 1 });
            for (let i = 0; i < 5; i++) feu.push({ x: o.x + (Math.random() - .5) * 20, y: yb, vx: (Math.random() - .5) * 40, vy: -H * (.3 + Math.random() * .2), v: 1, k: 1, s: u * 1.7 }); return false;
          }
          if (o.y > ye) { const k = Math.min(N - 1, Math.max(0, Math.floor(((o.x - W / 2) / lb / .94 + .5) * N))); if (o.mal) alerte[k] = 1; return false; }
          g.save(); g.globalAlpha = part(o.y, H * .04, H * .34) * .92 + .08; g.translate(o.x, o.y); const s = u * .42;
          if (o.mal) { g.strokeStyle = 'rgba(255,60,70,.28)'; g.lineWidth = s * .9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -s * 4.5); g.lineTo(0, 0); g.stroke(); g.rotate(o.a); g.fillStyle = '#ff4654'; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? s * .6 : s * 1.2, w = i * Math.PI / 8; g.lineTo(Math.cos(w) * q, Math.sin(w) * q); } g.fill(); g.fillStyle = '#05070d'; g.beginPath(); g.arc(0, 0, s * .28, 0, 7); g.fill(); }
          else { g.fillStyle = '#5bd8ac'; rond(-s * 1.2, -s * .8, s * 2.4, s * 1.6, s * .35); g.strokeStyle = '#05070d'; g.lineWidth = s * .2; g.beginPath(); g.moveTo(-s * .9, -s * .45); g.lineTo(0, s * .2); g.lineTo(s * .9, -s * .45); g.stroke(); }
          g.restore(); return true;
        });
        // rideau de feu
        g.globalCompositeOperation = 'lighter';
        rf += dt * actif * Math.min(330, lb * .34);
        while (rf > 1) { rf--; const x = Math.random(), bord = Math.abs(x - .5) * 2; feu.push({ x: mix(x0, x1, x), y: yb + Math.random() * 12, vx: (Math.random() - .5) * 50, vy: -H * (.13 + Math.random() * .2) * (.7 + bord * .7), v: 1, k: Math.random() < .3 + bord * .6 ? (Math.random() < .6 ? 1 : 2) : 0, s: u * (1.1 + Math.random() * 1.5) }); }
        feu = feu.filter(o => { o.v -= dt * 1.25; if (o.v <= 0) return false; o.x += (o.vx + Math.sin(t / 210 + o.y / 38) * 46) * dt; o.y += o.vy * dt; const s = o.s * (.35 + o.v * 1.1); g.globalAlpha = Math.min(1, o.v * 1.3) * .4; g.drawImage(FEU[o.k], o.x - s / 2, o.y - s * .75, s, s * 1.5); return true; });
        g.fillStyle = '#ffb27a'; ecl = ecl.filter(o => { o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 760 * dt; o.v -= dt * 1.8; if (o.v <= 0) return false; g.globalAlpha = o.v; rond(o.x, o.y, 4, 4, 2); return true; });
        g.globalAlpha = 1; tourne = requestAnimationFrame(dessiner);
      };
      return p => {
        P = p; const a = doux(part(p, .24, .42)), f = part(p, .92, 1);
        bo.style.transform = `translateY(${(1 - a) * -105}svh) scale(${mix(2.1, 1, a) + f * f * .16})`; bo.style.opacity = part(p, .24, .27);
        vr.style.transform = `rotateX(${mix(68, 0, a)}deg) rotateZ(${mix(-16, 0, a)}deg)`; vr.style.setProperty('--l', part(p, .42, .6));
        texte(et[0], p, 0, .24); texte(et[1], p, .4, .6); texte(et[2], p, .7, 1);
        if (!tourne) { dernier = performance.now(); tourne = requestAnimationFrame(dessiner); }
      };
    },

    // Impression : les machines passent une par une sous la lumière
    salle(sec) {
      const mo = $$('.modele', sec), et = $$('.etape', sec), n = mo.length;
      return p => {
        const d = portrait(), W = innerWidth, pos = doux(part(p, .24, .4)) + doux(part(p, .6, .76));
        mo.forEach((m, i) => {
          const k = i - pos, a = Math.abs(k), entre = doux(part(p, -.02 + i * .03, .1 + i * .03));
          m.style.transform = `translate(-50%,0) translateX(${k * W * (d ? .74 : .3)}px) translateZ(${-a * 420}px) translateY(${(1 - entre) * 90}svh) rotateY(${-k * 32}deg)`;
          m.style.opacity = d ? 1 - part(a, .5, 1) : k < 0 ? 1 - part(a, .4, .85) : 1 - part(a, 1.1, 1.9); m.style.zIndex = 5 - Math.round(a * 2); m.style.filter = `brightness(${mix(1, .62, Math.min(1, a))})`;
          m.firstElementChild.style.setProperty('--l', 1 - Math.min(1, a) * 1);
          texte(et[i], p, [0, .37, .73][i], [.24, .6, 1][i]);
        });
      };
    },

    // Impression : les pages jaillissent du vrai copieur
    copieur(sec) {
      const ma = $('.machine', sec), v = $('.vraie', ma), pg = $$('.page', sec), et = $$('.etape', sec);
      return p => {
        const W = innerWidth, H = innerHeight, d = portrait(), e = doux(part(p, 0, .12)), z = doux(part(p, .44, .54)) * (1 - doux(part(p, .72, .82))), sc = part(p, .52, .72);
        ma.style.transform = `translateY(${(1 - e) * 50}%) scale(${mix(1, d ? 1.35 : 1.5, z)})`; ma.style.transformOrigin = '55% 12%';
        v.style.setProperty('--jour', 1); v.style.setProperty('--l', part(p, .02, .2) + part(p, .74, .92) * 0);
        v.style.setProperty('--s', Math.sin(sc * Math.PI * 1.5) ** 2); v.style.setProperty('--so', Math.min(part(p, .5, .54), 1 - part(p, .7, .74)));
        const r = ma.getBoundingClientRect(), ec = sec.firstElementChild.getBoundingClientRect(), bx = r.left + r.width * .3, by = r.top - ec.top + r.height * .33, pw = pg[0].offsetWidth, ph = pg[0].offsetHeight;
        pg.forEach((f, i) => {
          const t = part(p, .08 + i * .045, .27 + i * .045), k = 1 - (1 - t) ** 2.4, sens = [-1, .25, -.55, .6, -.15, -1.1][i];
          const x = bx + (d ? sens * W * .5 : -W * .1 + sens * W * .07) * k, y = by + (Math.sin(Math.PI * k) * -H * .16) + k * H * (.12 + (i % 3) * .1);
          f.style.transform = `translate3d(${x - pw / 2}px,${y - ph / 2}px,${k * (d ? 520 : 330)}px) rotateX(${mix(76, -18 + i * 9, k)}deg) rotateY(${sens * 34 * k}deg) rotateZ(${sens * 30 * k}deg) scale(${mix(.42, 1, k)})`;
          f.style.opacity = t > 0 ? Math.min(1, t * 9) * (1 - part(t, .72, 1)) : 0;
        });
        texte(et[0], p, 0, .4); texte(et[1], p, .5, .7); texte(et[2], p, .82, 1);
      };
    },

    // Télécom : le vrai téléphone sonne, puis la caméra tourne autour
    appel(sec) {
      const te = $('.telephone', sec), v = $('.vraie', te), ca = $('.carte', sec), an = $('.anneaux', sec), et = $$('.etape', sec);
      return p => {
        const e = doux(part(p, 0, .1)), a = doux(part(p, .28, .4)), b = doux(part(p, .52, .62)), c = doux(part(p, .74, .86)), son = part(p, .05, .1) * (1 - part(p, .25, .3)), d = portrait();
        const z = mix(mix(mix(.8, 1, e), 2.05, a), d ? .8 : .86, c), fx = mix(mix(.5, .593, a), .85, b), fy = mix(mix(.5, .24, a), .5, b), g = 1 - c;
        const cx = mix(.5, fx, g * Math.min(1, a)), cy = mix(.5, fy, g * Math.min(1, a)), jx = Math.sin(p * 3000) * 5 * son, jr = Math.sin(p * 2700) * .9 * son;
        te.style.transform = `translate(${(.5 - cx) * 100 * z + (d ? 6 * a * g : 0)}%,${(.5 - cy) * 100 * z}%) translateX(${jx}px) scale(${z}) rotate(${jr}deg)`;
        v.style.transform = `rotateY(${mix(mix(-22, 8, e), -8, b) * (1 - a * .35) * (1 - c)}deg) rotateX(${mix(12, 0, e)}deg)`;
        v.style.setProperty('--l', part(p, .04, .22) + 0); v.style.setProperty('--lu', son + a * .4 * g);
        const k = Math.min(doux(part(p, .08, .14)), 1 - part(p, .25, .29)); ca.style.opacity = k; ca.style.transform = `translateY(${(1 - k) * 60}px) scale(${mix(.5, 1, k)}) rotate(${-jr * 1.5}deg)`;
        an.style.opacity = son;
        texte(et[0], p, 0, .25); texte(et[1], p, .38, .5); texte(et[2], p, .62, .73); texte(et[3], p, .85, 1);
      };
    },

    // Vidéosurveillance : la vraie caméra, en haut à gauche, éclaire la cour. La souris la dirige.
    ronde(sec) {
      const svg = $('.ronde', sec), po = $('#faisceau polygon', sec), ca = $('.cadreur', sec), et = $$('.etape', sec);
      const C = [[176, 490], [600, 470], [1006, 460]]; let P = 0, x = 600, y = 900;
      cour.dessiner = () => {
        const r = sec.getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > innerHeight) return;
        const W = svg.clientWidth, H = svg.clientHeight, d = portrait(), h = 700 / (1 - (d ? 200 : 78) / H), w = h * W / H, p = P;
        const a1 = doux(part(p, .4, .52)), a2 = doux(part(p, .68, .8)), on = part(p, .12, .2), but = [mix(mix(C[0][0], C[1][0], a1), C[2][0], a2), mix(mix(C[0][1], C[1][1], a1), C[2][1], a2)];
        svg.setAttribute('viewBox', `${(w < 1150 ? mix(600, but[0], on) : 600) - w / 2} ${700 - h} ${w} ${h}`);
        const m = svg.getScreenCTM().inverse(), pt = (a, b) => new DOMPoint(a, b).matrixTransform(m), o = pt(souris.lx, souris.ly);
        let v = but, prise = 1;
        if (souris.active()) { const s = pt(souris.x, souris.y); v = [s.x, s.y]; }
        x += (v[0] - x) * .14; y += (v[1] - y) * .14;
        const pres = C.find(c => Math.hypot(c[0] - x, c[1] - y) < 190); prise = pres ? 1 : 0;
        const a = Math.atan2(y - o.y, x - o.x), l = .19, R = 3000, f = q => `${o.x + Math.cos(q) * R},${o.y + Math.sin(q) * R}`;
        po.setAttribute('points', on > .5 ? `${o.x},${o.y} ${f(a - l)} ${f(a + l)}` : '0,0 0,0 0,0');
        const c = pres || [x, y]; ca.setAttribute('transform', `translate(${c[0]} ${c[1]}) scale(${prise ? 1.05 : .55})`); ca.style.opacity = on;
      };
      return p => { P = p; cour.dessiner(); texte(et[0], p, 0, .1); texte(et[1], p, .24, .4); texte(et[2], p, .53, .67); texte(et[3], p, .81, 1); };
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

  // Les photos s'inclinent vers la souris
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    $$('[data-tilt]>img').forEach(i => { if (i.offsetParent) (i.closest('.corps-machine') || i.parentElement).style.setProperty('rotate', `${(-y * 1).toFixed(3)} ${(x * 1).toFixed(3)} 0 ${(Math.hypot(x, y) * 14).toFixed(2)}deg`); });
  }, { passive: true });

  // ───────── Animations d'arrivée : elles partent dès que la page s'affiche ─────────
  const visible = el => !!el.offsetHeight;
  const arrivees = {
    // Une imprimante qui imprime vraiment ce qu'on écrit
    imprimante(sec) {
      const pr = $('.presse', sec), fe = $('.fente', sec), ec = $('.ecran-machine', sec), f = $('form', sec), champ = $('input', f), auto = ['Bonjour et bienvenue !', 'Une panne ? On arrive en 4 h.', 'À vous : écrivez votre texte.'];
      let occupe = false, suite = null, feuille = null, n = 0, joue = 0;
      const imprimer = txt => {
        if (occupe) { suite = txt; return; } occupe = true;
        const cache = document.createElement('div'); cache.className = 'cache';
        const p = document.createElement('div'); p.className = 'tirage-papier';
        p.innerHTML = '<div><svg viewBox="0 0 558 650"><use href="#marque"/></svg><p></p><hr><small></small></div>';
        $('p', p).textContent = txt; p.style.setProperty('--t', (txt.length < 14 ? 19 : txt.length < 34 ? 15 : 11) + 'cqw');
        $('small', p).textContent = `Imprimé en direct, le ${new Date().toLocaleDateString('fr-FR')}`;
        cache.append(p); fe.append(cache); pr.classList.add('marche');
        const D = 2600, t0 = performance.now(), h = p.offsetHeight, id = ++joue;
        const avancer = t => {
          if (id !== joue) return; const v = borne((t - t0) / D), pas = 16, q = Math.floor(v * pas), u = borne(((v * pas) - q) * 1.7), a = v >= 1 ? 1 : (q + u) / pas;
          p.style.transform = `translateY(${(a - 1) * h}px)`; ec.firstChild.textContent = v < 1 ? `Impression ${Math.round(a * 100)} %` : 'Terminé'; ec.style.setProperty('--av', a);
          if (v < 1 && visible(sec)) return requestAnimationFrame(avancer);
          pr.classList.remove('marche');
          // la feuille se détache et vient vers le visiteur
          fe.append(p); cache.remove(); p.style.transform = ''; const w = fe.offsetWidth, d = innerWidth < 900;
          const gx = Math.max(-w * .98, Math.max(...$$('h1 .mot, form, .intro', sec).map(e => e.getBoundingClientRect().right)) - fe.getBoundingClientRect().left + w * .31); // sans toucher le texte
          const fin = d ? `translate(${-w * .12}px,${h * .3}px) rotate(-5deg) scale(1.18)` : `translate(${gx}px,${h * .1}px) rotate(-7deg) scale(1.42)`;
          if (feuille) { const v2 = feuille; v2.animate([{ transform: v2.style.transform }, { transform: `translate(${-w * 1.7}px,${innerHeight}px) rotate(-40deg) scale(1.3)` }], { duration: 750, easing: 'cubic-bezier(.6,0,.9,.4)' }).finished.finally(() => v2.remove()); }
          p.animate([{ transform: 'none' }, { transform: `translate(${-w * .3}px,${h * .42}px) rotate(5deg) scale(1.25)`, offset: .45 }, { transform: fin }], { duration: 1050, easing: 'cubic-bezier(.3,.7,.2,1)' }); p.style.transform = fin; feuille = p;
          setTimeout(() => { occupe = false; ec.firstChild.textContent = 'Prêt'; ec.style.setProperty('--av', 0); if (suite !== null) { const s = suite; suite = null; imprimer(s); } }, 700);
        };
        p.style.transform = `translateY(${-h}px)`; requestAnimationFrame(avancer);
      };
      f.addEventListener('submit', e => { e.preventDefault(); n = 99; imprimer(champ.value.trim() || champ.placeholder); });
      let min;
      return () => { clearTimeout(min); joue++; occupe = false; suite = null; feuille = null; fe.replaceChildren(); n = 0; const tour = () => { if (!visible(sec) || n >= auto.length) return; if (scrollY < innerHeight && document.activeElement !== champ) imprimer(auto[n++]); min = setTimeout(tour, 5600); }; min = setTimeout(tour, 1300); };
    },

    // Le bouclier OSE sur l'écran
    bouclier(sec) {
      const cv = $('canvas', sec), g = cv.getContext('2d'), marque = [...document.querySelectorAll('#marque path')].map(p => new Path2D(p.getAttribute('d')));
      const BOU = new Path2D('M0-100C30-78 62-70 88-68C92 6 66 66 0 104C-66 66-92 6-88-68C-62-70-30-78 0-100Z');
      let t0 = 0, tourne = 0, dernier = 0, att = [], ecl = [], choc = [], bloque = 0, alerte = 0, reste = 0;
      const lancer = (n, W, H) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; att.push({ a, r: Math.max(W, H) * (.62 + Math.random() * .5), v: W * (.13 + Math.random() * .12), s: Math.random() * 6 }); } };
      $('[data-attaque]', sec).addEventListener('click', () => { alerte = 1; lancer(46, cv.clientWidth, cv.clientHeight); });
      const image = t => {
        if (!visible(sec)) { tourne = 0; return; } tourne = requestAnimationFrame(image);
        const b = sec.getBoundingClientRect(); if (b.bottom < 0) { dernier = t; return; }
        const dt = Math.min(.05, (t - dernier) / 1000); dernier = t; const e = (t - t0) / 1000 - 1.1; if (e < 0) return;
        const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d)) cv.width = Math.round(W * d); if (cv.height !== Math.round(H * d)) cv.height = Math.round(H * d);
        g.setTransform(d, 0, 0, d, 0, 0); alerte = Math.max(0, alerte - dt * .42);
        const f = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .62); f.addColorStop(0, alerte > .3 ? '#3a1230' : '#0e3a7a'); f.addColorStop(1, '#04091a'); g.fillStyle = f; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(120,180,255,.09)'; g.lineWidth = 1; g.beginPath(); const q = W / 22; for (let x = (t / 60) % q; x < W; x += q) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = (t / 60) % q; y < H; y += q) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
        const cx = W / 2, cy = H * .5, k = H * .0021, N = 8, RX = W * .29, RY = H * .335, rx = W * .4, ry = H * .455, mont = borne(e / .9), pop = 1 + Math.sin(borne((e - .1) / .9) * Math.PI) * .25;
        // dôme
        const dome = borne((e - 1.1) / .8); g.save(); g.globalAlpha = dome; g.lineWidth = 2; g.strokeStyle = `rgba(110,200,255,${.4 + .2 * Math.sin(t / 300)})`; g.beginPath(); g.ellipse(cx, cy, rx * dome, ry * dome, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(60,150,255,.07)'; g.fill();
        g.setLineDash([W * .03, W * .02]); g.lineDashOffset = -t / 22; g.beginPath(); g.ellipse(cx, cy, rx * .955 * dome, ry * .955 * dome, 0, 0, 7); g.stroke(); g.restore();
        choc = choc.filter(c => { c.v -= dt * 2.1; if (c.v <= 0) return false; g.strokeStyle = `rgba(160,225,255,${c.v})`; g.lineWidth = 9 * c.v; g.lineCap = 'round'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, c.a - .22, c.a + .22); g.stroke(); return true; });
        // ordinateurs reliés
        for (let i = 0; i < N; i++) {
          const a = i / N * 6.283 + .39, v = doux(borne((e - .7 - i * .1) / .5)), x = cx + Math.cos(a) * RX, y = cy + Math.sin(a) * RY, u = H * .052 * v; if (!v) continue;
          g.strokeStyle = 'rgba(120,200,255,.38)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(mix(cx, x, v), mix(cy, y, v)); g.stroke();
          const w = (t / 1100 + i * .37) % 1; g.fillStyle = '#7fffd0'; g.beginPath(); g.arc(mix(cx, x, w), mix(cy, y, w), H * .0085, 0, 7); g.fill();
          g.fillStyle = '#e9f1fb'; g.beginPath(); g.roundRect(x - u * 1.35, y - u, u * 2.7, u * 1.75, u * .16); g.fill(); g.fillStyle = '#0c2d5e'; g.beginPath(); g.roundRect(x - u * 1.17, y - u * .84, u * 2.34, u * 1.43, u * .08); g.fill(); g.fillStyle = '#b9cbe0'; g.beginPath(); g.roundRect(x - u * 1.75, y + u * .8, u * 3.5, u * .26, u * .13); g.fill();
          if (e > 1.6 + i * .12) { g.strokeStyle = '#5bffb0'; g.lineWidth = u * .2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - u * .42, y - u * .12); g.lineTo(x - u * .1, y + u * .2); g.lineTo(x + u * .5, y - u * .46); g.stroke(); }
        }
        // bouclier
        g.save(); g.translate(cx, cy); const ech = k * (.2 + .8 * doux(mont)) * pop * (1 + Math.sin(t / 420) * .015); g.scale(ech * 1.12, ech * 1.12); g.shadowColor = alerte > .3 ? '#ff4654' : '#39a0ff'; g.shadowBlur = 46 * d; const s = g.createLinearGradient(-80, -100, 80, 100); s.addColorStop(0, '#4fb4ff'); s.addColorStop(.5, '#1b63b8'); s.addColorStop(1, '#0d3268'); g.globalAlpha = mont; g.fillStyle = s; g.fill(BOU); g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = '#dff1ff'; g.stroke(BOU);
        g.save(); g.clip(BOU); const lu = ((t / 1900) % 1.9 - .4) * 260 - 60; g.fillStyle = 'rgba(255,255,255,.22)'; g.transform(1, 0, -.4, 1, 0, 0); g.fillRect(lu, -140, 34, 280); g.restore();
        g.scale(.19, .19); g.translate(-547, -345); g.strokeStyle = '#fff'; g.lineWidth = 42; g.lineCap = 'round'; marque.forEach((m, i) => { g.lineCap = i ? 'round' : 'butt'; g.stroke(m); }); g.restore();
        // attaques
        if (dome >= 1) { reste += dt * 1.7; while (reste > 1) { reste--; lancer(1, W, H); } }
        att = att.filter(o => {
          o.r -= o.v * dt; o.s += dt * 4; const x = cx + Math.cos(o.a) * o.r, y = cy + Math.sin(o.a) * o.r, dedans = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
          if (dedans <= 1.03) { bloque++; choc.push({ a: Math.atan2((y - cy) / ry, (x - cx) / rx), v: 1 }); for (let i = 0; i < 9; i++) ecl.push({ x, y, vx: Math.cos(o.a) * (60 + Math.random() * 160) + (Math.random() - .5) * 180, vy: Math.sin(o.a) * (60 + Math.random() * 160) + (Math.random() - .5) * 180, v: 1 }); return false; }
          g.save(); g.translate(x, y); g.strokeStyle = 'rgba(255,70,84,.35)'; g.lineWidth = H * .012; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(o.a) * H * .08, Math.sin(o.a) * H * .08); g.stroke(); g.rotate(o.s); g.fillStyle = '#ff4654'; const z = H * .021; g.beginPath(); for (let i = 0; i < 16; i++) { const m = i % 2 ? z * .6 : z * 1.25, w = i * Math.PI / 8; g.lineTo(Math.cos(w) * m, Math.sin(w) * m); } g.fill(); g.restore(); return true;
        });
        g.fillStyle = '#ff9a7a'; ecl = ecl.filter(o => { o.x += o.vx * dt; o.y += o.vy * dt; o.v -= dt * 1.7; if (o.v <= 0) return false; g.globalAlpha = o.v; g.fillRect(o.x, o.y, H * .008, H * .008); return true; }); g.globalAlpha = 1;
        // textes de l'écran
        const T = Math.max(11, H * .04); g.textBaseline = 'top'; g.fillStyle = '#fff'; g.font = `600 ${T}px Outfit, sans-serif`; g.fillText('OSE Solutions', W * .03, H * .04); g.font = `500 ${T * .78}px Outfit, sans-serif`; g.fillStyle = alerte > .3 ? '#ff8d95' : '#5bffb0'; g.fillText(alerte > .3 ? 'Attaque en cours' : 'Protection active', W * .03, H * .04 + T * 1.3);
        g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(`${bloque} attaque${bloque > 1 ? 's' : ''} bloquée${bloque > 1 ? 's' : ''}`, W * .97, H * .045); g.fillStyle = '#9fc3ea'; g.fillText('Démonstration', W * .97, H * .045 + T * 1.1); g.textAlign = 'left';
      };
      return () => { t0 = dernier = performance.now(); att = []; ecl = []; choc = []; bloque = 0; alerte = 0; if (!tourne) tourne = requestAnimationFrame(image); };
    },

    // Une grosse caméra apparaît, part en haut à gauche et suit la souris
    camera(sec) {
      const c = $('[data-camera]'), corps = $('.corps', c), fond = $('.fond', c), globe = $('.globe', c), iris = $('.iris', c), ye = $$('.yeux b', c), ray = $('.rayon'), mire = $('.mire'), ronde = $('[data-scene=ronde]');
      let t0 = 0, tourne = 0, nx = 0, ny = 0, mx = innerWidth / 2, my = innerHeight / 2, vu = 0, ra = 0;
      const image = t => {
        if (!visible(sec)) { tourne = 0; return; } tourne = requestAnimationFrame(image);
        if (scrollY > innerHeight * .35 && t - t0 < 3200) t0 -= 90; // le visiteur défile déjà : elle se range plus vite
        const e = (t - t0) / 1000, W = innerWidth, H = innerHeight, d = W < 1000, vol = doux(borne((e - 2) / 1.15));
        const k0 = Math.min(W * .94 / 900, (H - 90) / 840) * (1 + .1 * (1 - borne(e / 2))), k1 = (d ? 118 : Math.min(250, W * .19)) / 900, k = Math.exp(mix(Math.log(k0), Math.log(k1), vol));
        const x = mix((W - 900 * k0) / 2, d ? 8 : 18, vol), y = mix(70, d ? 82 : 76, vol) - (1 - borne(e / .7)) ** 3 * 60;
        const r1 = sec.getBoundingClientRect(), r2 = ronde.getBoundingClientRect(), scene = r1.bottom > H * .45 || (r2.top < H * .55 && r2.bottom > H * .45);
        const allume = borne((e - .25) / 1.25), jour = mix(.06, 1, doux(borne((e - .5) / 1.2)));
        vu += ((d && !scene ? 0 : 1) - vu) * .12;
        const lx = x + 900 * k * .51, ly = y + 840 * k * .7; souris.lx = lx; souris.ly = ly;
        // où regarder : la souris, sinon elle surveille toute seule
        const bx = souris.active() ? souris.x : W * (.55 + .38 * Math.sin(t / 1500)), by = souris.active() ? souris.y : H * (.6 + .24 * Math.sin(t / 1050));
        mx += (bx - mx) * .16; my += (by - my) * .16;
        const dx = mx - lx, dy = my - ly, D = Math.hypot(dx, dy), s = D / (D + 170), tx = dx / (D || 1) * s, ty = dy / (D || 1) * s; nx += (tx - nx) * .2; ny += (ty - ny) * .2;
        c.style.transform = `translate(${x}px,${y}px) scale(${k})`; c.style.opacity = vu;
        corps.style.transform = `rotateY(${nx * 20}deg) rotateX(${-ny * 13}deg)`;
        globe.style.transform = `translate(${nx * 62}px,${ny * 40}px) scale(${1 - Math.abs(nx) * .05},${1 - Math.abs(ny) * .05})`; iris.style.transform = `translate(${nx * 88}px,${ny * 60}px)`;
        fond.style.setProperty('--jour', jour); globe.style.setProperty('--jour', jour); iris.style.opacity = jour;
        ye.forEach((b, i) => { b.style.opacity = i ? part(allume * ye.length, (i * 11) % ye.length, (i * 11) % ye.length + 2) * (.82 + .18 * Math.sin(t / 130 + i)) : 1; });
        const cible = scene && vol > .96 ? 1 : 0; ra += (cible - ra) * .1; const oeil = [lx + nx * 88 * k, ly + ny * 60 * k], L = Math.hypot(mx - oeil[0], my - oeil[1]);
        ray.style.opacity = ra * (r1.bottom > H * .45 ? .55 : 0); ray.style.width = L + 'px'; ray.style.transform = `translate(${oeil[0]}px,${oeil[1]}px) rotate(${Math.atan2(my - oeil[1], mx - oeil[0])}rad)`;
        mire.style.opacity = ra * (r1.bottom > H * .45 ? 1 : 0); mire.style.transform = `translate(${mx}px,${my}px)`; mire.style.left = mire.style.top = 0;
        cour.dessiner();
      };
      return () => { t0 = performance.now() - (scrollY > innerHeight * .6 ? 4000 : 0); if (!tourne) tourne = requestAnimationFrame(image); };
    }
  };
  const debuts = $$('[data-arrivee]').map(el => ({ el, lancer: arrivees[el.dataset.arrivee](el), vu: false }));
  const arriver = () => debuts.forEach(a => { const v = visible(a.el); if (v && !a.vu) a.lancer(); a.vu = v; });
  addEventListener('page', arriver); arriver();

  const liste = $$('[data-scene]').map(el => ({ el, jouer: scenes[el.dataset.scene](el), p: -1 }));
  const vues = $$('[data-p]').map(el => { const n = $('[data-compte]', el); return { el, p: -1, n, max: n ? parseFloat(n.dataset.compte.replace(',', '.')) : 0 }; });
  const noirs = $$('.noir');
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
      suivre(v, borne((H * .98 - r.top) / Math.min(H * .55, r.height + H * .25)), p => { v.el.style.setProperty('--p', p.toFixed(4)); if (v.n) v.n.textContent = (v.max * (1 - (1 - p) ** 2)).toFixed(1).replace('.', ','); });
    }
    for (const l of lignes) { const r = l.getBoundingClientRect(); if (r.height) l.style.setProperty('--v', borne((H * .82 - r.top) / (H * .22)).toFixed(3)); }
    $('.haut').classList.toggle('sombre', noirs.some(n => { const r = n.getBoundingClientRect(); return r.height && r.top < 80 && r.bottom > 40; }));
    if (!liste.some(s => s.el.dataset.scene === 'voyage' && s.el.offsetHeight)) $('.haut').classList.remove('sur');
    enCours = encore ? requestAnimationFrame(image) : 0;
  };
  const relancer = () => { if (!enCours) { avant = performance.now(); enCours = requestAnimationFrame(image); } };
  const refaire = () => { liste.forEach(s => { s.fait = undefined; }); vues.forEach(v => { v.fait = undefined; }); relancer(); };
  addEventListener('scroll', relancer, { passive: true });
  addEventListener('resize', refaire); addEventListener('page', refaire); addEventListener('load', refaire);
  refaire();
}
