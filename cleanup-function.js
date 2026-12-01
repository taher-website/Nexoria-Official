// functions/index.js - OPSIONAL. Menghapus akun baru tidak aktif tiap 15 menit walau tidak ada admin online.
// Syarat: paket Blaze + firebase-tools di komputer. Deploy: firebase deploy --only functions
const { onSchedule } = require('firebase-functions/v2/scheduler');
const admin = require('firebase-admin');
admin.initializeApp();

const SAFE = /^(nexo_offi01|taherjs|her|admin_2|developer|fais_aja023|fais_aja922)$/;

exports.bersihkanAkunBaru = onSchedule('every 15 minutes', async () => {
  const db = admin.database();
  const now = Date.now();
  const v = (await db.ref('nexoria/newbies').once('value')).val() || {};
  for (const k of Object.keys(v)) {
    if (now - Number(v[k]) < 3600000) continue;               // belum 1 jam
    const u = db.ref('nexoria/users/' + k);
    const [age, played, name] = await Promise.all([
      u.child('age').once('value'), u.child('played').once('value'), u.child('name').once('value')]);
    const up = {};
    up['nexoria/newbies/' + k] = null;
    if (!SAFE.test(k) && name.exists() && !age.exists() && !played.exists()) {
      ['users', 'board', 'presence', 'sessions', 'secrets'].forEach(x => (up['nexoria/' + x + '/' + k] = null));
    }
    await db.ref().update(up);
  }
});
