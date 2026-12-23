const test = require('node:test'), assert = require('node:assert');
const sec = require('../security'), { createStore } = require('../safe-store');
test('adresse : le 1er x-forwarded-for (ecrit par le visiteur) n\'est jamais cru', () => {
  const req = h => ({ headers: h, socket: { remoteAddress: '10.0.0.1' } });
  assert.equal(sec.clientIp(req({ 'x-forwarded-for': '1.1.1.1, 5.5.5.5' })), '5.5.5.5');
  assert.equal(sec.clientIp(req({ 'x-forwarded-for': '1.1.1.1', 'cf-connecting-ip': '7.7.7.7' })), '7.7.7.7');
  assert.equal(sec.clientIp(req({})), '10.0.0.1');
});
test('limiteur : bloque a la limite et oublie apres la fenetre', async () => {
  const l = sec.limiter(3, 60); for (let i = 0; i < 3; i++) { assert.equal(l.over('a'), false); l.hit('a'); }
  assert.equal(l.over('a'), true); assert.equal(l.over('b'), false);
  await new Promise(r => setTimeout(r, 90)); assert.equal(l.over('a'), false); l.sweep(); assert.equal(l.size, 0);
});
test('mot de passe : compatible avec les comptes existants', async () => {
  const c = require('crypto'), salt = 'ab', acc = { salt, hash: c.scryptSync('secret', salt, 64).toString('hex') };
  assert.equal(await sec.checkPw('secret', acc), true); assert.equal(await sec.checkPw('Secret', acc), false); assert.equal(await sec.checkPw('x', { salt: 'a', hash: null }), false);
});
test('sauvegarde : une ecriture ratee est gardee puis rejouee, sauf si le compte a ete efface', async () => {
  let down = true; const got = []; const s = createStore();
  s.attach({ collection: () => ({ updateOne: async (f, u) => { if (down) throw new Error('panne'); got.push([f._id, u.$set.v]); } }) });
  await s.put('libs', 'a', { v: 1 }); await s.put('libs', 'a', { v: 2 }); await s.put('libs', 'b', { v: 9 });
  s.forget('libs', 'b'); down = false; assert.equal(await s.flush(), 0); assert.deepEqual(got, [['a', 2]]);
});
