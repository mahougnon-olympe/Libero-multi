// ── Les evenements du 2 et 3 janvier 2027, et la saison « Le tour du Benin » ──────
// Ce fichier relie les cinq moteurs au serveur : horloge, sauvegarde, messages, rappels, suivi du proprietaire.
//   evt-saison.js : quatre cartes postales, du 2 au 24 janvier      evt-tour.js   : la tour du robot (samedi et dimanche)
//   evt-coupe.js  : la Coupe Ludo (samedi 16 h)                     evt-echecs.js : le probleme du dimanche
//   evt-chasse.js : la chasse au tresor (dimanche)
// Tests en local : EVT_NOW='2027-01-02T15:59:00+01:00' deplace l'horloge, EVT_VITESSE=10 accelere la Coupe.
const FIN = Date.parse('2027-01-25T00:00:00+01:00');       // fin de la saison (dimanche 24 janvier a minuit)
const FIN_WE = Date.parse('2027-01-11T00:00:00+01:00');    // les resultats du premier week-end restent affiches une semaine
const LIEUX = [null, ['Ouidah', 'Ouidah'], ['Abomey', 'Abomey'], ['la Pendjari', 'the Pendjari']];

module.exports = function createEvenements(base) {
  const { io } = base;
  const decal = process.env.EVT_NOW ? Date.parse(process.env.EVT_NOW) - Date.now() : 0;
  const now = () => Date.now() + decal;
  // Sauvegarde groupee : une ecriture toutes les 1,5 s au plus par evenement.
  const enAttente = new Map();
  const ecrit = id => { const e = enAttente.get(id); if (!e) return; clearTimeout(e.t); enAttente.delete(id); try { base.saveConfig(id, e.f()); } catch (err) { base.logError('evt.save', err); } };
  const save = (id, f) => { if (!enAttente.has(id)) enAttente.set(id, { f, t: setTimeout(() => ecrit(id), 1500) }); };
  const nomme = pid => { const e = pid && base.getEntry(pid); return e && e.name && e.name !== 'Anonyme' ? e.name : null; };
  const ctx = { ...base, now, FIN, save, nomme, vitesse: Math.max(1, Number(process.env.EVT_VITESSE) || 1), alerte: (t, b) => { try { base.adminAlert(t, b); } catch { /* sans importance */ } } };
  const saison = require('./evt-saison')(ctx), tour = require('./evt-tour')(ctx), echecs = require('./evt-echecs')(ctx), chasse = require('./evt-chasse')(ctx), coupe = require('./evt-coupe')(ctx);
  const MOD = { saison, tour, echecs, chasse, coupe };
  let ann = {}; // rappels deja envoyes

  const ouvert = () => now() < FIN;
  function vue(pid, lang) {
    const t = now(), out = { now: t, fin: FIN, pseudo: !!nomme(pid), saison: saison.vue(pid) };
    if (t < FIN_WE) { out.tour = tour.vue(pid); out.echecs = echecs.vue(pid); out.chasse = chasse.vue(pid, lang); out.coupe = coupe.vue(pid); }
    return out;
  }

  // ── Branchements dans le serveur ──
  const sur = (quoi, f) => { try { return f(); } catch (e) { base.logError('evt.' + quoi, e); return null; } };
  // Une partie est finie, quel que soit le jeu : un pas de la saison.
  const partie = pid => { if (pid && ouvert()) sur('partie', () => saison.pas(pid)); };

  function attach(socket, allow) {
    // L'identite est celle que la page a annoncee ; elle est verifiee comme pour les autres evenements.
    const de = d => base.safePlayerId(d && d.playerId);
    const rep = (cb, r) => { if (typeof cb === 'function') cb(r); };
    const action = (ev, max, ms, f) => socket.on(ev, (d, cb) => {
      if (!allow(ev, max, ms)) return rep(cb, { err: 'vite' });
      const pid = de(d); if (!pid) return rep(cb, { err: 'pseudo' });
      rep(cb, sur(ev, () => f(pid, d || {})) || { err: 'erreur' });
    });
    socket.on('evt-get', (d = {}) => {
      if (!ouvert() || !allow('evt-get', 40, 10_000)) return;
      const pid = de(d); if (d.coupe) socket.join('evt-coupe');
      sur('get', () => socket.emit('evt-state', vue(pid, d.lang)));
    });
    action('evt-carte', 20, 10_000, (pid, d) => ({ ok: saison.choisit(pid, d.k), state: { saison: saison.vue(pid) } }));
    action('evt-echecs', 12, 10_000, (pid, d) => echecs.joue(pid, d));
    action('evt-mot', 25, 10_000, (pid, d) => chasse.touche(pid, d));
    action('evt-mot-final', 10, 10_000, (pid, d) => chasse.verifie(pid, d));
    action('evt-inscris', 10, 10_000, (pid, d) => coupe.inscrit(pid, d.oui !== false));
    action('evt-table', 20, 10_000, (pid, d) => coupe.regarde(socket, pid, d.id));
    action('evt-ludo', 40, 10_000, (pid, d) => coupe.joue(pid, d));
    socket.on('evt-table-quitte', () => coupe.quitte(socket));
  }

  // ── Horloge : ouvertures, fermetures et rappels ──
  let sig = null;
  function tick() {
    if (!ouvert() && sig === 'fin') return;
    const s = ouvert() ? [saison.phase(), tour.phase(), echecs.phase(), chasse.phase(), saison.vue(null).cartes.filter(c => c.ouverte).length].join() : 'fin';
    if (sig !== null && sig !== s) io.emit('evt-changed'); sig = s;
    if (ouvert()) sur('coupe', () => coupe.tick());
  }
  function rappels() {
    const t = now(), d = new Date(t + 3_600_000), h = d.getUTCHours(), jour = d.toISOString().slice(0, 10);
    if (h < 10 || h >= 20) return;
    const envoie = (cle, cible, fr, en) => { if (ann[cle]) return; ann[cle] = 1; save('evt_ann', () => ann); for (const pid of base.abonnes()) if (cible(pid)) base.rappel(pid, cle, fr, en); };
    if (jour === '2027-01-03') envoie('evDim', () => true, ["Problème d'échecs et chasse au trésor", "C'est aujourd'hui, jusqu'à minuit. Une seule tentative pour le mat en 2 !"], ['Chess problem and treasure hunt', 'Today only, until midnight. One single try at the mate in 2!']);
    const k = ['2027-01-02', '2027-01-09', '2027-01-16', '2027-01-23'].indexOf(jour);
    if (k > 0) envoie('evCarte' + k, pid => { const j = saison._j(pid); return !!j && !j.p[k]; }, [`Nouvelle carte postale : ${LIEUX[k][0]}`, 'Dix parties, et elle est à toi.'], [`New postcard: ${LIEUX[k][1]}`, 'Ten games and it is yours.']);
  }

  const load = get => { for (const [n, m] of Object.entries(MOD)) sur('load.' + n, () => m.load(get('evt_' + n))); ann = get('evt_ann') || {}; };
  const start = () => { setInterval(tick, 1000); setInterval(() => sur('rappels', rappels), 60_000); };
  // Arret propre du serveur : rien ne reste en attente.
  const flush = () => { for (const id of [...enAttente.keys()]) ecrit(id); };
  function admin(action, quoi) {
    if (action === 'reset' && MOD[quoi]) { MOD[quoi].reset(); io.emit('evt-changed'); return { ok: true }; }
    const out = { ok: true, heure: new Date(now()).toISOString() }; for (const [n, m] of Object.entries(MOD)) out[n] = m.stats(); return out;
  }
  return { attach, load, start, tick, flush, admin, partie, vue, saison, tour, echecs, chasse, coupe, now };
};
