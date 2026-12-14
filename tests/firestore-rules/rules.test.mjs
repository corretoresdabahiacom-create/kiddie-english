// Testes das regras do Firestore. Rodar: cd tests/firestore-rules && npm install && npm test
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, query, where } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-kiddie',
  firestore: { rules: readFileSync(process.argv[2], 'utf8'), host: '127.0.0.1', port: 8080 },
});
let pass = 0, fail = 0;
async function t(name, p) { try { await p; pass++; console.log('ok  ', name); } catch (e) { fail++; console.log('FAIL', name, e.message); } }

const prof = (id, uid, extra={}) => ({ id, userId: uid, name: 'Ana', avatarId: 'robot', avatarColor: '#06b6d4', xp: 0, level: 1, coins: 20, createdAt: '2026-12-14T00:00:00Z', ...extra });
const cfg = (uid, consent=true) => ({ userId: uid, dailyGoalMinutes: 30, notificationsEnabled: true, preferredAccent: 'American Standard', ...(consent ? { consentVersion: '2026-12-14', consentAcceptedAt: '2026-12-14T00:00:00Z' } : {}) });

// Seed legacy data (sem userId em progress/schedules)
await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await setDoc(doc(db, 'profiles/pB'), prof('pB', 'bob'));
  await setDoc(doc(db, 'parentConfig/bob'), cfg('bob'));
  await setDoc(doc(db, 'lessonProgress/pB-animals'), { id: 'pB-animals', profileId: 'pB', lessonId: 'animals', completed: true, score: 90, completedAt: 'x' });
  await setDoc(doc(db, 'schedules/sB'), { id: 'sB', profileId: 'pB', title: 'Estudo', time: '16:00', days: ['Monday'] });
});

const alice = env.authenticatedContext('alice').firestore();
const bob = env.authenticatedContext('bob').firestore();
const anon = env.unauthenticatedContext().firestore();

// Consentimento
await t('alice sem consentimento não cria perfil', assertFails(setDoc(doc(alice, 'profiles/pA'), prof('pA', 'alice'))));
await t('alice cria config sem consentimento', assertSucceeds(setDoc(doc(alice, 'parentConfig/alice'), cfg('alice', false))));
await t('alice não grava campo extra na config', assertFails(setDoc(doc(alice, 'parentConfig/alice'), { ...cfg('alice'), admin: true })));
await t('alice registra consentimento', assertSucceeds(setDoc(doc(alice, 'parentConfig/alice'), cfg('alice'))));
await t('alice cria perfil próprio', assertSucceeds(setDoc(doc(alice, 'profiles/pA'), prof('pA', 'alice'))));
await t('alice não cria perfil em nome de bob', assertFails(setDoc(doc(alice, 'profiles/pX'), prof('pX', 'bob'))));
await t('nome vazio recusado', assertFails(setDoc(doc(alice, 'profiles/pY'), prof('pY', 'alice', { name: '' }))));

// Leitura cruzada (a falha original)
await t('alice NÃO lê perfil de bob', assertFails(getDoc(doc(alice, 'profiles/pB'))));
await t('alice NÃO lista todos os perfis', assertFails(getDocs(collection(alice, 'profiles'))));
await t('alice lista os próprios perfis', assertSucceeds(getDocs(query(collection(alice, 'profiles'), where('userId', '==', 'alice')))));
await t('anônimo não lê nada', assertFails(getDoc(doc(anon, 'profiles/pA'))));
await t('alice NÃO lê config de bob', assertFails(getDoc(doc(alice, 'parentConfig/bob'))));
await t('alice não altera perfil de bob', assertFails(updateDoc(doc(alice, 'profiles/pB'), { coins: 999 })));
await t('alice não transfere perfil próprio', assertFails(updateDoc(doc(alice, 'profiles/pA'), { userId: 'bob' })));
await t('alice atualiza moedas do próprio perfil', assertSucceeds(updateDoc(doc(alice, 'profiles/pA'), { coins: 50, xp: 10 })));

// Progresso
await t('alice grava progresso próprio', assertSucceeds(setDoc(doc(alice, 'lessonProgress/pA-animals'), { id: 'pA-animals', userId: 'alice', profileId: 'pA', lessonId: 'animals', completed: true, score: 80, completedAt: 'x' })));
await t('alice não grava progresso no perfil de bob', assertFails(setDoc(doc(alice, 'lessonProgress/pB-colors'), { id: 'pB-colors', userId: 'alice', profileId: 'pB', lessonId: 'colors', completed: true, score: 80, completedAt: 'x' })));
await t('alice NÃO lista todo o progresso', assertFails(getDocs(collection(alice, 'lessonProgress'))));
await t('alice lista o próprio progresso', assertSucceeds(getDocs(query(collection(alice, 'lessonProgress'), where('userId', '==', 'alice')))));
await t('alice NÃO lê progresso antigo de bob', assertFails(getDoc(doc(alice, 'lessonProgress/pB-animals'))));
await t('bob lê o próprio progresso antigo (sem userId)', assertSucceeds(getDoc(doc(bob, 'lessonProgress/pB-animals'))));
await t('bob migra o progresso antigo ao regravar', assertSucceeds(setDoc(doc(bob, 'lessonProgress/pB-animals'), { id: 'pB-animals', userId: 'bob', profileId: 'pB', lessonId: 'animals', completed: true, score: 95, completedAt: 'y' })));

// Agendas
await t('alice NÃO lista todas as agendas', assertFails(getDocs(collection(alice, 'schedules'))));
await t('alice cria agenda própria', assertSucceeds(setDoc(doc(alice, 'schedules/sA'), { id: 'sA', userId: 'alice', profileId: 'pA', title: 'Inglês', time: '16:00', days: ['Monday'] })));
await t('alice lista as próprias agendas', assertSucceeds(getDocs(query(collection(alice, 'schedules'), where('userId', '==', 'alice')))));
await t('alice não apaga agenda de bob', assertFails(deleteDoc(doc(alice, 'schedules/sB'))));
await t('bob atualiza agenda antiga com userId', assertSucceeds(setDoc(doc(bob, 'schedules/sB'), { id: 'sB', userId: 'bob', profileId: 'pB', title: 'Estudo', time: '16:00', days: ['Monday'], calendarEventId: 'evt1' })));

// Exclusão da conta
await t('alice apaga o próprio progresso', assertSucceeds(deleteDoc(doc(alice, 'lessonProgress/pA-animals'))));
await t('alice apaga a própria agenda', assertSucceeds(deleteDoc(doc(alice, 'schedules/sA'))));
await t('alice apaga o próprio perfil', assertSucceeds(deleteDoc(doc(alice, 'profiles/pA'))));
await t('alice apaga a própria config', assertSucceeds(deleteDoc(doc(alice, 'parentConfig/alice'))));

await env.cleanup();
console.log(`\n${pass} ok, ${fail} falhas`);
process.exit(fail ? 1 : 0);
