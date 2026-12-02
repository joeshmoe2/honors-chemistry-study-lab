const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const fs = require('fs');
(async () => {
  const env = await initializeTestEnvironment({ projectId: 'demo-chem', firestore: { rules: fs.readFileSync(require('path').join(__dirname, '..', 'firestore.rules'), 'utf8'), host: '127.0.0.1', port: 8085 } });
  const fsv = require('firebase/compat/app').default; require('firebase/compat/firestore');
  const ts = () => fsv.firestore.FieldValue.serverTimestamp();
  const prof = (email, extra = {}) => Object.assign({ email, name: 'Test', classPeriod: '', teacherStatus: 'none', progress: {}, lastActive: ts(), createdAt: ts(), verified: false }, extra);
  const ctx = (uid, email, verified = false) => env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
  let pass = 0, fail = 0; const t = async (name, p) => { try { await p; pass++; } catch (e) { fail++; console.log('✗', name, '-', e.message.split('\n')[0]); } };
  await env.clearFirestore();
  // seed: an admin, an approved teacher, a pending teacher, two students (rules bypassed, as the console would)
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore();
    await d.doc('admins/admin1').set({ note: 'owner' });
    await d.doc('users/teach1').set(prof('t@school.org', { teacherStatus: 'approved', verified: true }));
    await d.doc('users/pend1').set(prof('p@school.org', { teacherStatus: 'pending', verified: true }));
    await d.doc('users/stu2').set(prof('27jdoe@school.org', { progress: { u1: { a: 5, c: 4 } } }));
    await d.doc('users/teach2').set(prof('t2@school.org', { teacherStatus: 'approved', verified: true }));
    await d.doc('users/stu3').set(prof('stu3@school.org'));
    await d.doc('users/stu2/quizzes/q1').set({ unit: 'Unit 1', title: 'Unit 1 quiz', score: 7, total: 10, missed: [], at: new Date() });
  });
  const anon = env.unauthenticatedContext().firestore();
  const s1 = ctx('stu1', 'stu1@school.org'), s1v = ctx('stu1', 'stu1@school.org', true), s2 = ctx('stu2', '27jdoe@school.org');
  const teach = ctx('teach1', 't@school.org', true), pend = ctx('pend1', 'p@school.org', true), admin = ctx('admin1', 'boss@school.org', true);
  // --- signed out
  await t('anon cannot read a user', assertFails(anon.doc('users/stu2').get()));
  await t('anon cannot list users', assertFails(anon.collection('users').get()));
  // --- student self-service
  await t('student creates own record', assertSucceeds(s1.doc('users/stu1').set(prof('stu1@school.org'))));
  await t('student cannot create record for someone else', assertFails(s1.doc('users/stu9').set(prof('stu1@school.org'))));
  await t('student cannot fake their email', assertFails(s1.doc('users/stu1').set(prof('teacher@school.org'))));
  await t('student cannot lie about verification', assertFails(s1.doc('users/stu1').set(prof('stu1@school.org', { verified: true }))));
  await t('student cannot self-approve', assertFails(s1.doc('users/stu1').update({ teacherStatus: 'approved' })));
  await t('unverified student cannot request teacher', assertFails(s1.doc('users/stu1').update({ teacherStatus: 'pending' })));
  await t('student saves progress', assertSucceeds(s1.doc('users/stu1').update({ progress: { u1: { a: 3, c: 2 } }, lastActive: ts() })));
  await t('student cannot add unknown fields', assertFails(s1.doc('users/stu1').update({ role: 'teacher' })));
  await t('student reads own record', assertSucceeds(s1.doc('users/stu1').get()));
  await t('student cannot read another student', assertFails(s1.doc('users/stu2').get()));
  await t('student cannot list users', assertFails(s1.collection('users').get()));
  await t('student cannot read admins list', assertFails(s1.doc('admins/admin1').get()));
  await t('nobody can make themselves admin', assertFails(s1.doc('admins/stu1').set({ x: 1 })));
  // --- quizzes
  const q = (extra = {}) => Object.assign({ unit: 'Unit 7: Nomenclature', title: 'Unit 7 quiz', score: 8, total: 10, missed: ['a', 'b'], at: ts() }, extra);
  await t('student logs own quiz', assertSucceeds(s1.collection('users/stu1/quizzes').add(q())));
  await t('student cannot log quiz for someone else', assertFails(s1.collection('users/stu2/quizzes').add(q())));
  await t('score above 10 rejected', assertFails(s1.collection('users/stu1/quizzes').add(q({ score: 11 }))));
  await t('backdated quiz rejected', assertFails(s1.collection('users/stu1/quizzes').add(q({ at: new Date('2020-01-01') }))));
  await t('student cannot read others quizzes', assertFails(s1.collection('users/stu2/quizzes').get()));
  await t('student cannot read all quizzes', assertFails(s1.collectionGroup('quizzes').get()));
  // --- requesting teacher access
  await t('verified student can request teacher', assertSucceeds(s1v.doc('users/stu1').update({ teacherStatus: 'pending', requestedAt: ts(), verified: true })));
  await t('pending teacher still cannot read others', assertFails(pend.doc('users/stu2').get()));
  await t('pending teacher cannot list roster', assertFails(pend.collection('users').get()));
  // --- approved teacher
  await t('teacher lists roster', assertSucceeds(teach.collection('users').get()));
  await t('teacher reads all quizzes', assertSucceeds(teach.collectionGroup('quizzes').get()));
  await t('teacher cannot approve others', assertFails(teach.doc('users/pend1').update({ teacherStatus: 'approved' })));
  await t('teacher cannot edit student progress', assertFails(teach.doc('users/stu2').update({ progress: {} })));
  // --- classes
  const s3 = ctx('stu3', 'stu3@school.org'), teach2 = ctx('teach2', 't2@school.org', true);
  const cls = (uid, extra = {}) => Object.assign({ name: 'Honors Chem P3', code: 'K7P2QX', teacherUid: uid, teacherName: 'Ms. T', createdAt: ts() }, extra);
  await t('teacher creates a class', assertSucceeds(teach.doc('classes/K7P2QX').set(cls('teach1'))));
  await t('student cannot create a class', assertFails(s1.doc('classes/ABCDEF').set(cls('stu1', { code: 'ABCDEF' }))));
  await t('class code must match document id', assertFails(teach.doc('classes/ZZZZZZ').set(cls('teach1'))));
  await t('teacher cannot create class owned by someone else', assertFails(teach.doc('classes/QQQQQQ').set(cls('teach2', { code: 'QQQQQQ' }))));
  await t('other teacher cannot overwrite an existing code', assertFails(teach2.doc('classes/K7P2QX').set(cls('teach2'))));
  await t('other teacher cannot rename my class', assertFails(teach2.doc('classes/K7P2QX').update({ name: 'Mine now' })));
  await t('other teacher cannot delete my class', assertFails(teach2.doc('classes/K7P2QX').delete()));
  await t('owner teacher renames class', assertSucceeds(teach.doc('classes/K7P2QX').update({ name: 'Honors Chem Period 3' })));
  await t('owner cannot change class owner', assertFails(teach.doc('classes/K7P2QX').update({ teacherUid: 'teach2' })));
  await t('student looks up class by code', assertSucceeds(s1.doc('classes/K7P2QX').get()));
  await t('student cannot list classes', assertFails(s1.collection('classes').get()));
  await t('teacher lists classes', assertSucceeds(teach2.collection('classes').get()));
  await t('student joins a class', assertSucceeds(s3.doc('users/stu3').update({ classes: fsv.firestore.FieldValue.arrayUnion('K7P2QX') })));
  await t('student joins a second class', assertSucceeds(s3.doc('users/stu3').update({ classes: fsv.firestore.FieldValue.arrayUnion('ABC234') })));
  await t('more than 10 classes rejected', assertFails(s3.doc('users/stu3').update({ classes: ['A1','A2','A3','A4','A5','A6','A7','A8','A9','B1','B2'] })));
  await t('student leaves a class', assertSucceeds(s3.doc('users/stu3').update({ classes: fsv.firestore.FieldValue.arrayRemove('ABC234') })));
  await t('student cannot add classes to another student', assertFails(s3.doc('users/stu2').update({ classes: ['K7P2QX'] })));
  await t('admin deletes any class', assertSucceeds(admin.doc('classes/K7P2QX').delete()));
  // --- admin
  await t('admin approves teacher', assertSucceeds(admin.doc('users/pend1').update({ teacherStatus: 'approved', reviewedAt: ts() })));
  await t('admin cannot edit progress while approving', assertFails(admin.doc('users/stu2').update({ teacherStatus: 'none', progress: {} })));
  await t('admin revokes teacher', assertSucceeds(admin.doc('users/teach1').update({ teacherStatus: 'none', reviewedAt: ts() })));
  await t('revoked teacher loses roster access', assertFails(teach.collection('users').get()));
  console.log(`${pass} passed, ${fail} failed`);
  await env.cleanup(); process.exit(fail ? 1 : 0);
})();
