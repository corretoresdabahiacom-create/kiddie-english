/**
 * Migração única: grava o campo `userId` (UID do responsável) nos registros
 * antigos de `lessonProgress` e `schedules`, copiando do perfil da criança.
 *
 * Só é necessária se o app já tem dados reais criados antes das novas regras
 * do Firestore. Sem ela, esses registros antigos não aparecem nas listas
 * (as novas consultas filtram por userId).
 *
 * Como rodar (com uma conta de serviço do projeto Firebase):
 *   npm install --no-save firebase-admin
 *   GOOGLE_APPLICATION_CREDENTIALS=/caminho/conta-de-servico.json \
 *   FIREBASE_PROJECT_ID=seu-projeto node scripts/backfill-owner-ids.mjs
 *
 * Use DRY_RUN=1 para só listar o que seria alterado.
 * Se o banco não for o "(default)", defina FIRESTORE_DATABASE_ID.
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) {
  console.error('Defina FIREBASE_PROJECT_ID.');
  process.exit(1);
}
const dryRun = process.env.DRY_RUN === '1';

const app = initializeApp({ credential: applicationDefault(), projectId });
const db = process.env.FIRESTORE_DATABASE_ID
  ? getFirestore(app, process.env.FIRESTORE_DATABASE_ID)
  : getFirestore(app);

const profiles = await db.collection('profiles').get();
const ownerByProfile = new Map();
let profilesWithoutOwner = 0;
profiles.forEach((d) => {
  const userId = d.get('userId');
  if (userId) ownerByProfile.set(d.id, userId);
  else profilesWithoutOwner++;
});
console.log(`Perfis: ${profiles.size} (sem dono: ${profilesWithoutOwner})`);

for (const name of ['lessonProgress', 'schedules']) {
  const snap = await db.collection(name).get();
  let updated = 0;
  let orphan = 0;
  let batch = db.batch();
  let pending = 0;
  for (const d of snap.docs) {
    if (d.get('userId')) continue;
    const owner = ownerByProfile.get(d.get('profileId'));
    if (!owner) { orphan++; continue; }
    updated++;
    if (dryRun) continue;
    batch.update(d.ref, { userId: owner });
    if (++pending === 400) { await batch.commit(); batch = db.batch(); pending = 0; }
  }
  if (!dryRun && pending) await batch.commit();
  console.log(`${name}: ${snap.size} registros, ${updated} ${dryRun ? 'seriam atualizados' : 'atualizados'}, ${orphan} sem perfil dono (revisar e apagar)`);
}
