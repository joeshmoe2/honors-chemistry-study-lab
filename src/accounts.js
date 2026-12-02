/* ======================= ACCOUNTS + TEACHER PANEL (Firebase) =======================
   Included only in the GitHub Pages build when firebase-config.js has an apiKey.
   Students: sign in, progress and quiz results follow them to any device.
   Teachers: request access; once an admin approves, the teacher panel shows every student. */
const Accounts = (() => {
  const cfg = window.FIREBASE_CONFIG_OVERRIDE || (typeof FIREBASE_CONFIG !== 'undefined' ? FIREBASE_CONFIG : null);
  if (!(cfg && cfg.apiKey && typeof firebase !== 'undefined')) return { on: false };
  const OPT = Object.assign({ allowedDomains: [], studentEmailHints: true }, typeof ACCOUNT_OPTIONS !== 'undefined' ? ACCOUNT_OPTIONS : {});
  firebase.initializeApp(cfg);
  const auth = firebase.auth(), db = firebase.firestore(), FV = firebase.firestore.FieldValue;
  if (window.FIREBASE_EMULATOR) { auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); db.useEmulator('127.0.0.1', 8085); }
  const S = { classes: {}, user: null, prof: null, admin: false, claimVerified: false, ready: false, recent: [], pendingLocal: null, timer: null, saving: false, dirty: false, err: '' };
  const ref = () => db.doc('users/' + S.user.uid);
  const teacher = () => S.admin || (S.prof && S.prof.teacherStatus === 'approved');
  const labels = () => UNITS.map(u => ({ id: u.id, label: `Unit ${u.num}: ${u.name}`, short: `U${u.num}` }));
  const tot = p => Object.values(p || {}).reduce((s, x) => ({ a: s.a + (x.a || 0), c: s.c + (x.c || 0) }), { a: 0, c: 0 });
  function looksLikeStudent(email) {
    if (!OPT.studentEmailHints || !email) return '';
    const [local, dom = ''] = email.toLowerCase().split('@');
    if (/student/.test(dom)) return 'it uses a student email domain';
    if (/\d{2,}/.test(local)) return 'it contains numbers, like a graduation year or student ID';
    return '';
  }
  const domainOK = email => !OPT.allowedDomains.length || OPT.allowedDomains.some(d => String(email).toLowerCase().endsWith('@' + d.toLowerCase()));
  const when = t => { const d = t && t.toDate ? t.toDate() : t ? new Date(t) : null; return d && !isNaN(d) ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '—'; };
  const ago = t => { const d = t && t.toDate ? t.toDate() : null; if (!d) return '—'; const h = (Date.now() - d) / 36e5; return h < 1 ? 'just now' : h < 24 ? `${Math.floor(h)} h ago` : `${Math.floor(h / 24)} d ago`; };
  const ERR = { 'auth/invalid-credential': 'That email and password don’t match.', 'auth/wrong-password': 'That password isn’t right.', 'auth/user-not-found': 'No account uses that email. Create one below.', 'auth/email-already-in-use': 'An account already uses that email. Sign in instead, or use “Forgot password”.', 'auth/weak-password': 'Use a password of at least 6 characters.', 'auth/invalid-email': 'That email address isn’t valid.', 'auth/popup-closed-by-user': 'The Google window was closed before signing in.', 'auth/cancelled-popup-request': 'The Google window was closed before signing in.', 'auth/unauthorized-domain': 'This website isn’t authorized in Firebase yet. (Firebase → Authentication → Settings → Authorized domains.)', 'auth/operation-not-allowed': 'That sign-in method isn’t turned on in Firebase yet.', 'auth/network-request-failed': 'Couldn’t reach the sign-in service. Check the internet connection.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.', 'auth/missing-password': 'Enter a password.', 'permission-denied': 'The site’s database rules don’t allow that. If the site was just updated, the site owner needs to republish the Firestore rules.' };
  const msg = e => ERR[e && e.code] || (e && e.message) || 'Something went wrong.';

  /* ---------- top bar button ---------- */
  function topbar() {
    const b = $('#acctBtn'); if (!b) return; b.hidden = false;
    if (!S.ready) { b.textContent = '…'; return; }
    if (!S.user) { b.textContent = 'Sign in'; b.href = '#account'; return; }
    const first = ((S.prof && S.prof.name) || S.user.email || '').split(/[ @.]/)[0];
    b.textContent = teacher() ? `${first} · Teacher` : first; b.href = '#account';
  }
  /* ---------- save / sync ---------- */
  function save() {
    if (!S.user || !S.prof) return; if (S.saving) { S.dirty = true; return; }
    S.saving = true; S.dirty = false;
    ref().update({ progress: Progress.d, lastActive: FV.serverTimestamp(), verified: S.claimVerified })
      .catch(e => toast('Progress not saved: ' + msg(e))).finally(() => { S.saving = false; if (S.dirty) save(); });
  }
  const later = () => { clearTimeout(S.timer); S.timer = setTimeout(save, 2000); };
  Hooks.progress = () => { if (S.user && S.prof) later(); };
  Hooks.quizDone = info => {
    if (!S.user || !S.prof) return;
    const lab = info.unit === 'mixed' ? 'Mixed Review' : (labels().find(l => l.id === info.unit) || {}).label || info.title;
    const row = { unit: lab.slice(0, 80), title: String(info.title).slice(0, 80), score: info.score | 0, total: 10, missed: (info.missed || []).slice(0, 10).map(m => String(m).slice(0, 100)), at: FV.serverTimestamp() };
    S.recent.unshift(Object.assign({}, row, { at: null }));
    db.collection(`users/${S.user.uid}/quizzes`).add(row).then(() => toast('Quiz saved to your account')).catch(e => toast('Quiz not saved: ' + msg(e)));
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.timer) { clearTimeout(S.timer); S.timer = null; save(); } });
  /* ---------- auth state ---------- */
  auth.onAuthStateChanged(async u => {
    S.user = u; S.prof = null; S.admin = false; S.recent = []; S.pendingLocal = null;
    if (!u) {
      if (S.ready) { Progress.d = {}; Store.set('progress', {}); updateProgressUI(); }  // signed out: clear this device
      S.ready = true; refresh(); return;
    }
    if (!domainOK(u.email)) { S.err = `Please sign in with your school account (${OPT.allowedDomains.map(d => '@' + d).join(' or ')}).`; await auth.signOut(); return; }
    try {
      const tok = await u.getIdTokenResult(); S.claimVerified = tok.claims.email_verified === true;
      let snap = await ref().get();
      if (!snap.exists) {
        await ref().set({ email: u.email, name: (S.pendingName || u.displayName || u.email.split('@')[0]).slice(0, 80), classPeriod: '', teacherStatus: 'none', progress: {}, lastActive: FV.serverTimestamp(), createdAt: FV.serverTimestamp(), verified: S.claimVerified });
        snap = await ref().get();
      }
      S.prof = snap.data();
      const local = Progress.d || {}, server = S.prof.progress || {};
      if (tot(local).a > 0 && JSON.stringify(local) !== JSON.stringify(server)) S.pendingLocal = local;
      Progress.d = JSON.parse(JSON.stringify(server)); Store.set('progress', Progress.d); updateProgressUI();
      try { S.admin = (await db.doc('admins/' + u.uid).get()).exists; } catch (e) { S.admin = false; }
      if (S.admin && S.prof.teacherStatus !== 'approved') { try { await ref().update({ teacherStatus: 'approved', reviewedAt: FV.serverTimestamp() }); S.prof.teacherStatus = 'approved'; } catch (e) { } }  // keep the site owner out of the student roster
      try { const qs = await db.collection(`users/${u.uid}/quizzes`).orderBy('at', 'desc').limit(10).get(); S.recent = qs.docs.map(d => d.data()); } catch (e) { }
      S.classes = {}; await Promise.all((S.prof.classes || []).map(c => db.doc('classes/' + c).get().then(d => { S.classes[c] = d.exists ? d.data() : null; }).catch(() => { S.classes[c] = null; })));
      S.err = '';
    } catch (e) { S.err = 'Signed in, but your account couldn’t load: ' + msg(e); }
    S.ready = true; refresh();
  });
  function refresh() {
    topbar();
    const h = (location.hash || '').slice(1);
    if (h === 'account') renderAccount($('#app')); else if (h === 'teacher') renderTeacher($('#app')); else if (!h || h === 'home') home();
  }
  /* ---------- home additions ---------- */
  function home() {
    const note = $('[data-savenote]'); const box = $('#myResults'); if (!note || !box) return;
    if (!S.ready) return;
    note.innerHTML = S.user ? `Signed in as <b>${esc(S.user.email)}</b>. Your progress and quiz scores are saved to your account and follow you to any device.` : 'Progress is saved on this device. <a href="#account">Sign in</a> to keep it with your account and let your teacher see your work.';
    let html = '';
    if (S.pendingLocal) html += pendingBanner();
    if (teacher()) html += `<div class="callout" style="margin-bottom:14px"><b>Teacher</b> · <a href="#teacher">Open the teacher panel →</a></div>`;
    else if (S.user && S.prof && !(S.prof.classes || []).length) html += `<div class="callout" style="margin-bottom:14px"><b>Got a class code from your teacher?</b> <a href="#account">Join your class →</a></div>`;
    if (S.user && S.recent.length) html += `<section class="card" style="margin-bottom:14px"><h3 style="margin-bottom:8px">My recent quizzes</h3>${quizTable(S.recent.slice(0, 8), false)}</section>`;
    box.innerHTML = html; wirePending(box);
  }
  function pendingBanner() { const t = tot(S.pendingLocal); return `<div class="callout" data-pending style="margin-bottom:14px"><b>This device has ${t.a} practice answers from before you signed in.</b> Add them to your account? If this is a shared computer and they aren’t yours, choose “No”.<div class="row" style="margin-top:8px"><button class="btn sm primary" type="button" data-addlocal>Yes, add them</button><button class="btn sm" type="button" data-droplocal>No</button></div></div>`; }
  function wirePending(box) {
    const a = $('[data-addlocal]', box), d = $('[data-droplocal]', box); if (!a) return;
    a.onclick = () => { const L = S.pendingLocal; Object.keys(L).forEach(k => { const s = Progress.d[k] || { a: 0, c: 0 }; Progress.d[k] = { a: s.a + (L[k].a || 0), c: s.c + (L[k].c || 0) }; }); S.pendingLocal = null; Store.set('progress', Progress.d); updateProgressUI(); save(); toast('Added to your account'); refresh(); };
    d.onclick = () => { S.pendingLocal = null; toast('Kept your account’s progress only'); refresh(); };
  }
  function quizTable(list, withMissed) {
    return `<div class="tscroll"><table class="t small"><tr><th>When</th><th>Quiz</th><th>Score</th>${withMissed ? '<th>Missed questions</th>' : ''}</tr>${list.map(r => `<tr><td>${r.at ? when(r.at) : 'just now'}</td><td>${esc(r.unit)}</td><td>${r.score} / ${r.total}</td>${withMissed ? `<td>${(r.missed || []).map(m => esc(m)).join('<br>') || '—'}</td>` : ''}</tr>`).join('')}</table></div>`;
  }
  /* ---------- account page ---------- */
  function renderAccount(app) {
    if (!app) return;
    if (!S.ready) { app.innerHTML = '<div class="wrap panel"><p class="muted">Checking sign-in…</p></div>'; return; }
    if (!S.user) return renderSignIn(app);
    const P = S.prof || {}; const st = S.admin ? 'admin' : P.teacherStatus || 'none'; const hint = looksLikeStudent(S.user.email);
    const roleTxt = { admin: 'Admin (site owner): you approve teachers', approved: 'Teacher (approved)', pending: 'Student · teacher request waiting for approval', denied: 'Student · teacher request was not approved', none: 'Student' }[st];
    app.innerHTML = `<div class="mixed"><div class="wrap panel stack" style="max-width:760px">
      <h1 style="font-size:1.6rem">My account</h1>
      ${S.err ? `<div class="qfb no">${esc(S.err)}</div>` : ''}${S.pendingLocal ? pendingBanner() : ''}
      <div class="card"><dl class="kv"><dt>Email</dt><dd>${esc(S.user.email)} ${S.claimVerified ? '<span class="badge pill-good">verified</span>' : '<span class="badge pill-warn">not verified</span>'}</dd><dt>Role</dt><dd>${roleTxt}</dd><dt>Progress</dt><dd>${tot(Progress.d).c} of ${tot(Progress.d).a} correct</dd></dl>
        ${S.claimVerified ? '' : `<p class="small" style="margin-top:8px">Check your inbox for a verification link (needed only for teacher access). <button class="btn sm" type="button" data-resend>Resend link</button> <button class="btn sm" type="button" data-recheck>I’ve verified it</button></p>`}</div>
      ${teacher() ? '' : classesCard(P)}
      <form class="card stack" data-prof><label class="fld" for="acName">Name your teacher will see<input id="acName" type="text" maxlength="80" value="${esc(P.name || '')}"></label><div><button class="btn primary" type="submit">Save name</button></div></form>
      ${teacher() ? `<a class="btn primary" href="#teacher">Open the teacher panel →</a>` : ''}
      ${!teacher() ? `<div class="card"><h3 style="margin-bottom:6px">Are you a teacher?</h3>${
        st === 'pending' ? `<p>Your request is waiting for the site owner to approve it.</p><button class="btn sm" type="button" data-cancel>Cancel request</button>`
        : hint ? `<p class="small">This account looks like a student account because ${hint}, so teacher access isn’t offered. If you are a teacher, contact the site owner.</p>`
        : `<p class="small">${st === 'denied' ? 'Your earlier request wasn’t approved. You can ask again. ' : ''}Teacher accounts can see every student’s progress, so the site owner must approve them.${S.claimVerified ? '' : ' Verify your email first.'}</p><button class="btn" type="button" data-request ${S.claimVerified ? '' : 'disabled'}>Request teacher access</button>`}</div>` : ''}
      ${S.recent.length ? `<div class="card"><h3 style="margin-bottom:8px">My recent quizzes</h3>${quizTable(S.recent, false)}</div>` : ''}
      <div><button class="btn ghost" type="button" data-out>Sign out</button></div></div></div>`;
    wirePending(app);
    $('[data-prof]', app).onsubmit = e => { e.preventDefault(); const name = $('#acName', app).value.trim().slice(0, 80) || S.user.email.split('@')[0];
      ref().update({ name, verified: S.claimVerified }).then(() => { S.prof.name = name; toast('Saved'); topbar(); }).catch(e2 => toast(msg(e2))); };
    wireClasses(app);
    const on = (sel, fn) => { const n = $(sel, app); if (n) n.onclick = fn; };
    on('[data-out]', () => auth.signOut().then(() => { toast('Signed out'); location.hash = 'home'; }));
    on('[data-resend]', () => S.user.sendEmailVerification().then(() => toast('Verification email sent')).catch(e => toast(msg(e))));
    on('[data-recheck]', async () => { await S.user.reload(); const tok = await S.user.getIdTokenResult(true); S.claimVerified = tok.claims.email_verified === true; if (S.claimVerified) { await ref().update({ verified: true }).catch(() => { }); toast('Email verified'); } else toast('Not verified yet. Open the link in the email first.'); renderAccount(app); });
    on('[data-request]', () => ref().update({ teacherStatus: 'pending', requestedAt: FV.serverTimestamp(), verified: S.claimVerified }).then(() => { S.prof.teacherStatus = 'pending'; toast('Request sent'); renderAccount(app); }).catch(e => toast(msg(e))));
    on('[data-cancel]', () => ref().update({ teacherStatus: 'none' }).then(() => { S.prof.teacherStatus = 'none'; renderAccount(app); }).catch(e => toast(msg(e))));
  }
  function classesCard(P) {
    const mine = P.classes || [];
    return `<div class="card stack" data-classes><h3>My classes</h3>${mine.length ? `<ul style="list-style:none;margin:0;padding:0">${mine.map(c => { const k = S.classes[c]; return `<li class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><span style="min-width:0">${k ? `<b>${esc(k.name)}</b><br><span class="small muted">${esc(k.teacherName || '')} · code <span class="mono">${c}</span></span>` : `<span class="muted">Class ${c} no longer exists</span>`}</span><button class="btn sm ghost" type="button" data-leave="${c}">Leave</button></li>`; }).join('')}</ul>` : '<p class="small muted">You haven’t joined a class yet. Ask your teacher for the class code.</p>'}
      <form class="row" data-join autocomplete="off"><input id="acCode" type="text" maxlength="9" placeholder="e.g. K7P2QX" aria-label="Class code" style="text-transform:uppercase;letter-spacing:.08em;font-family:var(--f-mono);flex:1;min-width:150px"><button class="btn primary" type="submit">Join class</button></form>
      <p class="small" data-jmsg aria-live="polite">${mine.length ? 'You can join more than one class (up to 10).' : ''}</p></div>`;
  }
  function wireClasses(app) {
    const jf = $('[data-join]', app); if (!jf) return;
    const say = (t, bad) => { const m = $('[data-jmsg]', app); m.textContent = t; m.style.color = bad ? 'var(--bad)' : ''; };
    jf.onsubmit = async e => {
      e.preventDefault(); const code = $('#acCode', app).value.toUpperCase().replace(/[^A-Z0-9]/g, ''); const mine = S.prof.classes || [];
      if (code.length !== 6) return say('Class codes are 6 letters and numbers, like K7P2QX.', true);
      if (mine.includes(code)) return say('You’re already in that class.', true);
      if (mine.length >= 10) return say('You can be in up to 10 classes. Leave one first.', true);
      say('Looking up the class…');
      try {
        const d = await db.doc('classes/' + code).get(); if (!d.exists) return say('No class uses that code. Check it with your teacher.', true);
        await ref().update({ classes: FV.arrayUnion(code), verified: S.claimVerified });
        S.prof.classes = [...mine, code]; S.classes[code] = d.data(); toast(`Joined ${d.data().name}`); renderAccount(app);
      } catch (err) { say(msg(err), true); }
    };
    $$('[data-leave]', app).forEach(b => b.onclick = () => { const c = b.dataset.leave;
      ref().update({ classes: FV.arrayRemove(c), verified: S.claimVerified }).then(() => { S.prof.classes = (S.prof.classes || []).filter(x => x !== c); delete S.classes[c]; toast('Left the class'); renderAccount(app); }).catch(e => toast(msg(e))); });
  }
  function renderSignIn(app) {
    app.innerHTML = `<div class="mixed"><div class="wrap panel stack" style="max-width:520px">
      <h1 style="font-size:1.6rem">Sign in</h1><p class="muted">Signing in saves your progress and quiz scores to your account, so they follow you to any device and your teacher can see them. Students don’t need approval.</p>
      ${S.err ? `<div class="qfb no">${esc(S.err)}</div>` : ''}
      <button class="btn primary" type="button" data-google style="min-height:50px">Sign in with Google</button>
      <p class="small muted">If Google says your school blocked access, use your school email and a password below instead.</p>
      <div class="hr"></div>
      <div class="seg" role="tablist"><button class="btn sm on" type="button" data-mode="in">I have an account</button><button class="btn sm" type="button" data-mode="up">Create an account</button></div>
      <form class="stack" data-form autocomplete="on">
        <label class="fld" for="siName" data-nameRow hidden>Your name<input id="siName" type="text" autocomplete="name" maxlength="80"></label>
        <label class="fld" for="siEmail">School email<input id="siEmail" type="email" autocomplete="email" required></label>
        <label class="fld" for="siPw">Password<input id="siPw" type="password" autocomplete="current-password" minlength="6" required></label>
        <div class="row"><button class="btn primary" type="submit" data-go>Sign in</button><button class="btn ghost sm" type="button" data-forgot>Forgot password?</button></div>
        <p class="small" data-msg aria-live="polite"></p></form></div></div>`;
    let mode = 'in'; const f = $('[data-form]', app), say = (t, bad) => { const m = $('[data-msg]', app); m.textContent = t; m.style.color = bad ? 'var(--bad)' : ''; };
    $('.seg', app).onclick = e => { const b = e.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; $$('[data-mode]', app).forEach(x => x.classList.toggle('on', x === b)); $('[data-nameRow]', app).hidden = mode !== 'up'; $('[data-go]', app).textContent = mode === 'up' ? 'Create account' : 'Sign in'; $('#siPw', app).autocomplete = mode === 'up' ? 'new-password' : 'current-password'; say(''); };
    $('[data-google]', app).onclick = () => { S.err = ''; const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      auth.signInWithPopup(p).catch(e => { if (e.code === 'auth/popup-blocked') return auth.signInWithRedirect(p); say(msg(e), true); }); };
    $('[data-forgot]', app).onclick = () => { const em = $('#siEmail', app).value.trim(); if (!em) { say('Type your email first, then press “Forgot password?”.', true); return; } auth.sendPasswordResetEmail(em).then(() => say('Password reset email sent. Check your inbox.')).catch(e => say(msg(e), true)); };
    f.onsubmit = async e => { e.preventDefault(); S.err = ''; const em = $('#siEmail', app).value.trim(), pw = $('#siPw', app).value;
      if (!domainOK(em)) { say(`Use your school email (${OPT.allowedDomains.map(d => '@' + d).join(' or ')}).`, true); return; }
      say(mode === 'up' ? 'Creating your account…' : 'Signing in…');
      try {
        if (mode === 'up') { const nm = $('#siName', app).value.trim(); S.pendingName = nm; const cred = await auth.createUserWithEmailAndPassword(em, pw); if (nm) await cred.user.updateProfile({ displayName: nm }); cred.user.sendEmailVerification().catch(() => { }); }
        else await auth.signInWithEmailAndPassword(em, pw);
      } catch (err) { say(msg(err), true); } };
  }
  /* ---------- teacher panel ---------- */
  const T = { users: [], quizzes: [], classes: [], cls: null, q: '', unit: '', open: null, del: null, loaded: false };
  const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';  // no I, L, O, 0, 1: easy to read aloud
  async function createClass(name) {
    for (let i = 0; i < 8; i++) {
      const code = Array.from(crypto.getRandomValues(new Uint32Array(6)), v => ALPH[v % ALPH.length]).join(''); const r = db.doc('classes/' + code);
      if ((await r.get()).exists) continue;
      await r.set({ name, code, teacherUid: S.user.uid, teacherName: ((S.prof && S.prof.name) || S.user.email).slice(0, 80), createdAt: FV.serverTimestamp() }); return code;
    }
    throw new Error('Couldn’t make a unique class code. Try again.');
  }
  async function loadTeacher() {
    const [us, qs] = await Promise.all([db.collection('users').get(), db.collectionGroup('quizzes').limit(3000).get()]);
    // classes need the newer security rules; if Firebase still has the old ones, show students anyway
    try { T.classes = (await db.collection('classes').get()).docs.map(d => d.data()); T.oldRules = false; } catch (e) { T.classes = []; T.oldRules = true; }
    T.users = us.docs.map(d => Object.assign({ uid: d.id }, d.data()));
    T.quizzes = qs.docs.map(d => Object.assign({ uid: d.ref.parent.parent.id }, d.data())).sort((a, b) => ((b.at && b.at.toMillis && b.at.toMillis()) || 0) - ((a.at && a.at.toMillis && a.at.toMillis()) || 0));
    T.loaded = true;
  }
  function csv(rows) { return rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n'); }
  function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  async function renderTeacher(app) {
    if (!app) return;
    if (!S.ready) { app.innerHTML = '<div class="wrap panel"><p class="muted">Checking sign-in…</p></div>'; return; }
    if (!S.user || !teacher()) { app.innerHTML = `<div class="wrap panel stack" style="max-width:640px"><h1 style="font-size:1.6rem">Teacher panel</h1><p>${S.user ? 'This account isn’t an approved teacher yet. Request access from <a href="#account">My account</a>.' : 'Sign in with an approved teacher account to see student progress. <a href="#account">Sign in</a>'}</p></div>`; return; }
    app.innerHTML = '<div class="wrap panel"><p class="muted">Loading students…</p></div>';
    try { await loadTeacher(); } catch (e) { app.innerHTML = `<div class="wrap panel"><div class="qfb no">Couldn’t load student data: ${esc(msg(e))}</div></div>`; return; }
    drawTeacher(app);
  }
  function drawTeacher(app) {
    const L = labels(); const students = T.users.filter(u => !['approved', 'pending'].includes(u.teacherStatus));
    const byName = (a, b) => String(a.name).localeCompare(String(b.name));
    const myCls = T.classes.filter(c => c.teacherUid === S.user.uid).sort(byName), others = T.classes.filter(c => c.teacherUid !== S.user.uid).sort(byName);
    const clsName = {}; T.classes.forEach(c => { clsName[c.code] = c.name; }); const myCodes = new Set(myCls.map(c => c.code));
    if (T.cls == null || (T.cls !== 'all' && T.cls !== 'mine' && !clsName[T.cls]) || (T.cls === 'mine' && !myCls.length)) T.cls = myCls.length ? 'mine' : 'all';
    const inSel = u => { const cs = u.classes || []; return T.cls === 'all' ? true : T.cls === 'mine' ? cs.some(c => myCodes.has(c)) : cs.includes(T.cls); };
    const count = code => students.filter(u => (u.classes || []).includes(code)).length;
    const clsOf = u => (u.classes || []).map(c => clsName[c]).filter(Boolean);
    const sel = v => v === T.cls ? 'selected' : '';
    const shown = students.filter(u => inSel(u) && (!T.q || `${u.name} ${u.email}`.toLowerCase().includes(T.q.toLowerCase()))).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const ids = new Set(shown.map(u => u.uid)); const qz = T.quizzes.filter(q => ids.has(q.uid) && (!T.unit || q.unit === T.unit));
    const week = Date.now() - 7 * 864e5; const active = shown.filter(u => u.lastActive && u.lastActive.toMillis && u.lastActive.toMillis() > week).length;
    const avg = qz.length ? Math.round(10 * qz.reduce((s, q) => s + q.score, 0) / qz.length) : null;
    const miss = {}; qz.forEach(q => (q.missed || []).forEach(m => { const k = q.unit + '\u0000' + m; miss[k] = (miss[k] || 0) + 1; }));
    const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 15);
    const units = [...new Set(T.quizzes.map(q => q.unit))].sort();
    const pend = T.users.filter(u => u.teacherStatus === 'pending'), appr = T.users.filter(u => u.teacherStatus === 'approved');
    app.innerHTML = `<div class="mixed"><div class="wrap panel stack">
      <div class="row" style="justify-content:space-between"><h1 style="font-size:1.6rem">Teacher panel</h1><div class="row"><button class="btn sm" type="button" data-reload>Refresh</button><button class="btn sm" type="button" data-csvr>Download roster (CSV)</button><button class="btn sm" type="button" data-csvq>Download quiz results (CSV)</button></div></div>
      ${S.admin ? `<section class="card stack"><h2 style="font-size:1.15rem">Teacher accounts (admin)</h2>
        ${pend.length ? `<div class="tscroll"><table class="t small"><tr><th>Waiting for approval</th><th>Email</th><th>Requested</th><th></th></tr>${pend.map(u => { const h = looksLikeStudent(u.email); return `<tr><td>${esc(u.name)}</td><td>${esc(u.email)} ${u.verified ? '' : '<span class="badge pill-warn">unverified</span>'}${h ? `<div class="small" style="color:var(--warn)">⚠ Looks like a student: ${h}</div>` : ''}</td><td>${when(u.requestedAt)}</td><td><div class="row"><button class="btn sm primary" type="button" data-approve="${u.uid}">Approve</button><button class="btn sm" type="button" data-deny="${u.uid}">Deny</button></div></td></tr>`; }).join('')}</table></div>` : '<p class="small muted">No teacher requests waiting.</p>'}
        ${appr.length ? `<div class="tscroll"><table class="t small"><tr><th>Approved teachers</th><th>Email</th><th></th></tr>${appr.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.uid === S.user.uid ? '<span class="small muted">you (admin)</span>' : `<button class="btn sm" type="button" data-revoke="${u.uid}">Remove teacher access</button>`}</td></tr>`).join('')}</table></div>` : ''}</section>` : ''}
      ${T.oldRules ? `<div class="qfb no"><b>Class codes are turned off until Firebase has the updated security rules.</b> Copy all of <a href="https://github.com/joeshmoe2/honors-chemistry-study-lab/blob/main/firestore.rules" target="_blank" rel="noopener">firestore.rules</a>, then in Firebase open Firestore Database → Rules, replace everything, and click Publish. ${S.admin ? '' : 'Ask the site owner to do this.'}</div>` : ''}
      <section class="card stack"><h2 style="font-size:1.15rem">My classes</h2>
        ${myCls.length ? `<div class="tscroll"><table class="t small"><tr><th>Class</th><th>Code for students</th><th>Students</th><th></th></tr>${myCls.map(c => `<tr><td>${esc(c.name)}</td><td><span class="mono" style="font-size:1.2rem;font-weight:700;letter-spacing:.1em">${c.code}</span> <button class="btn sm ghost" type="button" data-copy="${c.code}">Copy</button></td><td>${count(c.code)}</td><td>${T.del === c.code ? `<div class="row"><span class="small">Delete this class? Students keep their accounts.</span><button class="btn sm" type="button" data-delyes="${c.code}">Yes, delete</button><button class="btn sm ghost" type="button" data-delno>Cancel</button></div>` : `<button class="btn sm ghost" type="button" data-del="${c.code}">Delete</button>`}</td></tr>`).join('')}</table></div>` : '<p class="small">Create a class, then give its code to your students. They enter it on <b>My account → Join class</b>. A student can be in several classes.</p>'}
        <form class="row" data-newclass autocomplete="off"><input id="tpNew" type="text" maxlength="80" placeholder="Class name, e.g. Honors Chem – Period 3" aria-label="New class name" style="flex:1;min-width:200px"><button class="btn primary" type="submit">Create class</button></form></section>
      <div class="row"><label class="fld">Class<select id="tpCls">${myCls.length ? `<option value="mine" ${sel('mine')}>All my classes</option>` : ''}${myCls.map(c => `<option value="${c.code}" ${sel(c.code)}>${esc(c.name)}</option>`).join('')}<option value="all" ${sel('all')}>All students</option>${others.length ? `<optgroup label="Other teachers’ classes">${others.map(c => `<option value="${c.code}" ${sel(c.code)}>${esc(c.name)} (${esc(c.teacherName || '')})</option>`).join('')}</optgroup>` : ''}</select></label><label class="fld grow" for="tpQ" style="min-width:180px">Search students<input id="tpQ" type="text" style="width:100%" value="${esc(T.q)}" placeholder="name or email"></label><label class="fld">Quiz unit<select id="tpUnit"><option value="">All units</option>${units.map(u => `<option ${u === T.unit ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label></div>
      <div class="overall"><div class="stat"><b>${shown.length}</b><span>students</span></div><div class="stat"><b>${active}</b><span>active this week</span></div><div class="stat"><b>${qz.length}</b><span>quizzes taken</span></div><div class="stat"><b>${avg == null ? '—' : avg + '%'}</b><span>avg quiz score</span></div></div>
      <section class="stack"><h2 style="font-size:1.15rem">Students</h2>${shown.length ? `<div class="tscroll"><table class="t small"><tr><th>Name</th><th>Classes</th><th>Last active</th><th>Correct / tried</th>${L.map(l => `<th title="${esc(l.label)}">${l.short}</th>`).join('')}</tr>
        ${shown.map(u => { const t2 = tot(u.progress); return `<tr><td><button class="btn sm ghost" type="button" data-open="${u.uid}" style="min-height:32px;padding:2px 6px;text-align:left">${esc(u.name || u.email)}</button><div class="small muted">${esc(u.email)}${u.verified ? '' : ' · unverified'}</div></td><td>${clsOf(u).map(esc).join('<br>') || '<span class="muted">—</span>'}</td><td>${ago(u.lastActive)}</td><td>${t2.a ? `${t2.c} / ${t2.a} (${Math.round(100 * t2.c / t2.a)}%)` : '—'}</td>${L.map(l => { const p = (u.progress || {})[l.id]; return `<td>${p && p.a ? `${p.c}/${p.a}` : ''}</td>`; }).join('')}</tr>${T.open === u.uid ? `<tr><td colspan="${4 + L.length}"><div class="card"><b>${esc(u.name)}: quizzes</b>${(() => { const mine = T.quizzes.filter(q => q.uid === u.uid); return mine.length ? quizTable(mine, true) : '<p class="small muted">No quizzes yet.</p>'; })()}</div></td></tr>` : ''}`; }).join('')}</table></div>` : `<p class="muted">${T.cls === 'mine' || myCodes.has(T.cls) ? 'No students have joined yet. Share the class code: students enter it on My account → Join class.' : 'No students match. Students appear here after they sign in for the first time.'}</p>`}</section>
      <section class="stack"><h2 style="font-size:1.15rem">Most-missed quiz questions</h2>${top.length ? `<div class="tscroll"><table class="t small"><tr><th>Times missed</th><th>Question</th><th>Unit</th></tr>${top.map(([k, n]) => { const [unit, q] = k.split('\u0000'); return `<tr><td>${n}</td><td>${esc(q)}</td><td>${esc(unit)}</td></tr>`; }).join('')}</table></div>` : '<p class="small muted">No missed questions yet.</p>'}<p class="small muted">Random practice questions differ each time, so counts group identical wording (fixed questions repeat most).</p></section>
      <section class="stack"><h2 style="font-size:1.15rem">Latest quizzes</h2>${qz.length ? `<div class="tscroll"><table class="t small"><tr><th>When</th><th>Student</th><th>Quiz</th><th>Score</th></tr>${qz.slice(0, 50).map(q => { const u = T.users.find(x => x.uid === q.uid) || {}; return `<tr><td>${when(q.at)}</td><td>${esc(u.name || u.email || '')}</td><td>${esc(q.unit)}</td><td>${q.score} / ${q.total}</td></tr>`; }).join('')}</table></div>` : '<p class="small muted">No quizzes yet.</p>'}</section>
    </div></div>`;
    const re = () => drawTeacher(app);
    $('#tpCls', app).onchange = e => { T.cls = e.target.value; re(); };
    $('[data-newclass]', app).onsubmit = async e => { e.preventDefault(); const name = $('#tpNew', app).value.trim().slice(0, 80); if (!name) { toast('Type a class name first.'); return; }
      try { const code = await createClass(name); toast(`Created ${name}: code ${code}`); T.cls = code; renderTeacher(app); } catch (err) { toast(msg(err)); } };
    $('#tpUnit', app).onchange = e => { T.unit = e.target.value; re(); };
    let deb; $('#tpQ', app).oninput = e => { clearTimeout(deb); deb = setTimeout(() => { T.q = e.target.value; re(); const i = $('#tpQ', app); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    app.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.open) { T.open = T.open === b.dataset.open ? null : b.dataset.open; re(); }
      if ('reload' in b.dataset) renderTeacher(app);
      const setStatus = (uid, status, ok) => db.doc('users/' + uid).update({ teacherStatus: status, reviewedAt: FV.serverTimestamp() }).then(() => { toast(ok); renderTeacher(app); }).catch(err => toast(msg(err)));
      if (b.dataset.approve) setStatus(b.dataset.approve, 'approved', 'Teacher approved');
      if (b.dataset.deny) setStatus(b.dataset.deny, 'denied', 'Request denied');
      if (b.dataset.revoke) setStatus(b.dataset.revoke, 'none', 'Teacher access removed');
      if (b.dataset.copy) { const c = b.dataset.copy; try { await navigator.clipboard.writeText(c); toast(`Copied ${c}`); } catch (err2) { toast(`Class code: ${c}`); } }
      if (b.dataset.del) { T.del = b.dataset.del; re(); }
      if ('delno' in b.dataset) { T.del = null; re(); }
      if (b.dataset.delyes) { const c = b.dataset.delyes; db.doc('classes/' + c).delete().then(() => { T.del = null; toast('Class deleted'); renderTeacher(app); }).catch(err => toast(msg(err))); }
      if ('csvr' in b.dataset) download('roster.csv', csv([['Name', 'Email', 'Classes', 'Last active', 'Correct', 'Tried', ...L.flatMap(l => [l.short + ' correct', l.short + ' tried'])], ...shown.map(u => { const t2 = tot(u.progress); return [u.name, u.email, clsOf(u).join('; '), u.lastActive && u.lastActive.toDate ? u.lastActive.toDate().toISOString() : '', t2.c, t2.a, ...L.flatMap(l => { const p = (u.progress || {})[l.id] || {}; return [p.c || 0, p.a || 0]; })]; })]));
      if ('csvq' in b.dataset) download('quiz-results.csv', csv([['Time', 'Name', 'Email', 'Classes', 'Quiz', 'Score', 'Out of', 'Missed questions'], ...qz.map(q => { const u = T.users.find(x => x.uid === q.uid) || {}; return [q.at && q.at.toDate ? q.at.toDate().toISOString() : '', u.name, u.email, clsOf(u).join('; '), q.unit, q.score, q.total, (q.missed || []).join(' | ')]; })]));
    };
  }
  ExtraRoutes.account = app => renderAccount(app);
  ExtraRoutes.teacher = app => renderTeacher(app);
  Hooks.home = () => home();
  topbar();
  return { on: true, get state() { return S; } };
})();
