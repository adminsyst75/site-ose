{
  // À COMPLÉTER : adresse du service qui reçoit les formulaires.
  // Tant que c'est vide, rien n'est envoyé et le visiteur est invité à appeler ou écrire.
  const ENVOI = { contact: '', candidature: '' };

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Menu mobile
  const burger = $('.burger'), menu = $('.menu');
  const basculer = o => { menu.classList.toggle('ouvert', o); burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Fermer' : 'Menu'; };
  burger.addEventListener('click', () => basculer(!menu.classList.contains('ouvert')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) basculer(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { basculer(false); burger.focus(); } });

  // Visiteur dont l'ordinateur coupe les animations : il peut les lancer lui-même
  $('.activer').addEventListener('click', () => { try { localStorage.anim = '1'; } catch { } location.reload(); });

  // Avis clients
  const avis = $('.avis');
  if (avis) {
    const aller = d => avis.scrollBy({ left: d * (avis.firstElementChild.offsetWidth + 20), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    $$('[data-avis]').forEach(b => b.addEventListener('click', () => aller(+b.dataset.avis)));
    avis.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); aller(d); } });
  }

  // Liens internes à une page
  $$('[data-vers]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.getElementById(a.dataset.vers).scrollIntoView(); }));

  // Démonstration GED (documents fictifs)
  const q = $('#ged-q');
  if (q) {
    const docs = [
      ['Facture', 'Facture F-2026-118', 'Imprimerie Martin', '12/11/2026'], ['Contrat', 'Contrat de maintenance', 'Imprimerie Martin', '03/02/2026'],
      ['Bon de livraison', 'Bon de livraison 4471', 'Garage Delmas', '28/10/2026'], ['Facture', 'Facture F-2026-097', 'Cabinet Rousseau', '30/09/2026'],
      ['Bon de livraison', 'Bon de livraison 4502', 'Imprimerie Martin', '05/11/2026'], ['Contrat', 'Avenant au contrat', 'Imprimerie Martin', '02/09/2026'],
      ['RH', 'Fiche de poste, assistante', 'Interne', '15/06/2026'], ['Contrat', 'Bail commercial', 'SCI des Lilas', '01/09/2024'],
      ['Facture', 'Facture F-2025-203', 'Imprimerie Martin', '18/12/2025'], ['Bon de livraison', 'Bon de livraison 4390', 'Cabinet Rousseau', '09/09/2026'],
      ['RH', 'Attestation de formation', 'Interne', '22/04/2025'], ['Contrat', 'Assurance des locaux', 'Mutuelle Horizon', '10/01/2026']];
    let type = 'Tous';
    const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const surligner = (el, txt, mots) => {
      let i = 0; const p = plat(txt);
      while (i < txt.length) {
        const s = mots.map(m => [p.indexOf(m, i), m.length]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0])[0];
        if (!s || p.length !== txt.length) { el.append(txt.slice(i)); break; }
        const mk = document.createElement('mark'); mk.textContent = txt.slice(s[0], s[0] + s[1]);
        el.append(txt.slice(i, s[0]), mk); i = s[0] + s[1];
      }
      return el;
    };
    const afficher = () => {
      const mots = plat(q.value).split(/\s+/).filter(Boolean);
      const r = docs.filter(d => (type === 'Tous' || d[0] === type) && mots.every(m => plat(d.join(' ')).includes(m)));
      $('#ged-n').textContent = r.length ? `${r.length} document${r.length > 1 ? 's' : ''} sur ${docs.length}` : 'Aucun document. Essayez « facture », « contrat » ou « 2025 ».';
      $('#ged-l').replaceChildren(...r.slice(0, 5).map(d => {
        const li = document.createElement('li'), t = document.createElement('time');
        surligner(t, d[3], mots);
        li.append(surligner(document.createElement('b'), d[1], mots), t, surligner(document.createElement('span'), d[2], mots));
        return li;
      }));
    };
    $('#ged-t').append(...['Tous', 'Facture', 'Contrat', 'Bon de livraison', 'RH'].map(t => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', t === type);
      b.addEventListener('click', () => { type = t; $$('#ged-t button').forEach(x => x.setAttribute('aria-pressed', x === b)); afficher(); });
      return b;
    }));
    q.addEventListener('input', afficher); afficher();
  }

  // Formulaires
  $$('form[data-form]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const etat = $('.etat', f), dire = (t, ok) => { etat.textContent = t; etat.classList.toggle('ok', !!ok); etat.hidden = false; };
    const faux = $$('input,select,textarea', f).find(c => !c.checkValidity());
    if (faux) {
      const nom = faux.closest('label').firstChild.textContent.trim();
      dire(faux.validity.valueMissing ? `Complétez le champ « ${nom} ».` : `Vérifiez le champ « ${nom} » : le format ne semble pas correct.`);
      faux.focus(); return;
    }
    const url = ENVOI[f.dataset.form];
    if (!url) { dire('L’envoi en ligne n’est pas encore activé. Appelez-nous au 01 43 58 12 12 ou écrivez à contact@ose-solutions.fr.'); return; }
    const b = $('button', f); b.disabled = true;
    try {
      const r = await fetch(url, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      f.reset(); dire('Message envoyé. Nous vous répondrons dans les meilleurs délais.', true);
    } catch { dire('Le message n’est pas parti. Réessayez, ou appelez-nous au 01 43 58 12 12.'); }
    b.disabled = false;
  }));
}
