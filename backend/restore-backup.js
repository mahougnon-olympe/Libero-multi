// Restaure une copie quotidienne. A lancer a la main, serveur ARRETE, avec MONGODB_URI dans l'environnement.
//   node restore-backup.js                          liste les copies
//   node restore-backup.js 2026-12-24 libs          montre ce qui serait restaure (n'ecrit rien)
//   node restore-backup.js 2026-12-24 libs --ecrire remet les documents de la copie (les plus recents non presents dans la copie sont gardes)
require('dotenv').config();
const { MongoClient } = require('mongodb');
const { createStore, BACKUP_COLS } = require('./safe-store');
(async () => {
  const [day, col, go] = process.argv.slice(2);
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI manquante');
  const c = await new MongoClient(process.env.MONGODB_URI).connect(), db = c.db('libero'), st = createStore(); st.attach(db);
  try {
    if (!day) { console.table((await st.listBackups()).map(b => ({ jour: b.day, joueurs: b.counts.libs, comptes: b.counts.accounts, Ko: Math.round(b.bytes / 1024) }))); return; }
    for (const n of col ? [col] : BACKUP_COLS) {
      const docs = await st.readBackup(day, n);
      if (!docs) { console.log(`${n} : absent de la copie`); continue; }
      console.log(`${n} : ${docs.length} document(s) dans la copie, ${await db.collection(n).countDocuments()} en base`);
      if (go === '--ecrire' && docs.length) { await db.collection(n).bulkWrite(docs.map(d => ({ replaceOne: { filter: { _id: d._id }, replacement: d, upsert: true } }))); console.log('  restaure'); }
    }
  } finally { await c.close(); }
})().then(() => process.exit(0), e => { console.error(e.message); process.exit(1); });
