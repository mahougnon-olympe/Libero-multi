// Sauvegarde sure des donnees des joueurs dans MongoDB.
//  - une ecriture ratee est gardee et retentee (avant : perdue au redemarrage) ;
//  - a l'arret du serveur (chaque deploiement), on attend la fin des ecritures ;
//  - une copie complete par jour, gardee 7 jours, dans la collection `backups` (restauration : restore-backup.js).
const zlib = require('zlib');
const { promisify } = require('util');
const gzip = promisify(zlib.gzip), gunzip = promisify(zlib.gunzip);
const BACKUP_COLS = ['libs', 'accounts', 'leaderboard', 'trivia_leaderboard', 'snake_leaderboard', 'snake_mode_lb', 'luffy_leaderboard', 'player_aliases', 'libs_purchases', 'server_config', 'comments', 'suggestions', 'portrait_templates', 'gift_codes'];
const KEEP = 7, PART = 12 * 1024 * 1024; // un document MongoDB fait 16 Mo au plus

function createStore({ log = () => {} } = {}) {
  let db = null; const boot = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const failed = new Map(), inflight = new Set(), mine = new Map();
  const run = (col, id, set) => {
    const p = db.collection(col).updateOne({ _id: id }, { $set: { ...set, _w: boot, _u: Date.now() } }, { upsert: true })
      .then(() => { const f = failed.get(col + '|' + id); if (f && f.set === set) failed.delete(col + '|' + id); })
      .catch(e => { if (!failed.has(col + '|' + id)) failed.set(col + '|' + id, { col, id, set }); log('ecriture ' + col, e); })
      .finally(() => inflight.delete(p));
    inflight.add(p); return p;
  };
  const S = {
    boot, failed,
    attach(d) { db = d; },
    put(col, id, set) {
      if (!db) return;
      const k = col + '|' + id; mine.set(k, Date.now());
      failed.delete(k); // la valeur la plus recente remplace celle en attente
      return run(col, id, set);
    },
    // Compte efface par le joueur : une ecriture en attente ne doit pas le faire revenir.
    forget(col, id) { const k = col + '|' + id; failed.delete(k); mine.set(k, Date.now()); },
    retry() { if (!db) return; for (const f of [...failed.values()]) run(f.col, f.id, f.set); },
    async flush(ms = 8000) {
      S.retry();
      await Promise.race([Promise.allSettled([...inflight]), new Promise(r => setTimeout(r, ms))]);
      return failed.size;
    },
    // Pendant un deploiement, l'ancien serveur ecrit encore apres que le nouveau a lu la base :
    // on relit ces ecritures-la, sauf si ce joueur a deja bouge ici.
    async catchUp(cols, since) {
      if (!db) return 0; let n = 0;
      for (const [col, apply] of Object.entries(cols)) {
        const docs = await db.collection(col).find({ _u: { $gt: since }, _w: { $ne: boot } }).toArray();
        for (const d of docs) if (!mine.has(col + '|' + d._id)) { apply(d); n++; }
      }
      return n;
    },
    async backup(day) {
      if (!db) return null;
      if (await db.collection('backups').findOne({ _id: day + '/fin' })) return null;
      const counts = {}; let bytes = 0;
      for (const col of BACKUP_COLS) {
        const docs = await db.collection(col).find().toArray(); counts[col] = docs.length;
        const { EJSON } = require('mongodb').BSON; const z = await gzip(EJSON.stringify(docs)); bytes += z.length;
        for (let i = 0, k = 0; i < z.length; i += PART, k++) await db.collection('backups').replaceOne({ _id: `${day}/${col}/${k}` }, { day, col, k, data: z.subarray(i, i + PART) }, { upsert: true });
      }
      // La marque de fin est ecrite en dernier : une copie interrompue n'est jamais prise pour une copie complete.
      await db.collection('backups').replaceOne({ _id: day + '/fin' }, { day, at: Date.now(), counts, bytes }, { upsert: true });
      const days = (await db.collection('backups').find({ counts: { $exists: true } }).project({ day: 1, at: 1 }).sort({ at: -1 }).toArray()).map(d => d.day);
      for (const old of days.slice(KEEP)) await db.collection('backups').deleteMany({ day: old });
      return { day, counts, bytes };
    },
    async readBackup(day, col) {
      const parts = await db.collection('backups').find({ day, col }).sort({ k: 1 }).toArray();
      if (!parts.length) return null;
      const { EJSON } = require('mongodb').BSON;
      return EJSON.parse((await gunzip(Buffer.concat(parts.map(p => Buffer.from(p.data.buffer))))).toString());
    },
    listBackups: () => db ? db.collection('backups').find({ counts: { $exists: true } }).project({ day: 1, at: 1, counts: 1, bytes: 1, _id: 0 }).sort({ at: -1 }).toArray() : Promise.resolve([]),
  };
  setInterval(() => S.retry(), 30_000).unref();
  return S;
}
module.exports = { createStore, BACKUP_COLS };
