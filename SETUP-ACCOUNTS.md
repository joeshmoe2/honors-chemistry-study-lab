# Turning on sign-ins and the teacher panel

Sign-ins use **Firebase**, Google’s free backend for web apps. You create a Firebase project under your own Google account, and student accounts, progress and quiz results are stored there. This takes about 15 minutes, all in the Firebase website. Nothing to install.

Sign-ins work on the **GitHub Pages** site (https://joeshmoe2.github.io/honors-chemistry-study-lab/). The claude.ai link stays as it is, without sign-ins: it isn’t allowed to connect to Firebase.

**What you get once it’s on:**
- **Students** sign in with Google or with their school email and a password. No approval needed. Their progress and quiz scores follow them to any device.
- **Teachers** request access from *My account*. You approve or deny each request. Approved teachers see the **Teacher panel**: every student’s progress by unit, all quiz scores, the most-missed questions, and CSV downloads.
- **Classes:** teachers create classes in the Teacher panel, and each gets a 6-character code (like `K7P2QX`). Students enter codes on *My account* to join, and can be in several classes at once (up to 10).
- **You (admin)** approve teachers and can remove teacher access.

---

## 1. Create the Firebase project

1. Go to **https://console.firebase.google.com** and sign in. A personal Google account is simplest; some school accounts block the Firebase console.
2. Click **Create a project** (or **Add project**). Name it `chem-study-lab`. Turn **Google Analytics off**. Click **Create project**.

## 2. Register the website and copy its settings

1. On the project’s home page, click the **web icon `</>`** (“Add app”).
2. Nickname: `Chem Study Lab`. Leave “Firebase Hosting” **unchecked**. Click **Register app**.
3. You’ll see a block of code with `const firebaseConfig = { apiKey: "...", authDomain: "...", ... }`. **Copy those six values** (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
4. Send them to Claude in chat, or paste them into `src/firebase-config.js` and run `python3 src/build.py`.

These values are **not secret**. Every Firebase website sends them to the browser. Student data is protected by the security rules in step 4.

## 3. Turn on the sign-in methods

1. Left menu: **Build → Authentication → Get started**.
2. **Sign-in method** tab:
   - Click **Email/Password**, turn on the **first** switch only, **Save**.
   - Click **Add new provider → Google**, turn it on, pick your email as the support email, **Save**.
3. **Settings** tab → **Authorized domains** → **Add domain** → type `joeshmoe2.github.io` → **Add**.

## 4. Create the database and paste the security rules

1. Left menu: **Build → Firestore Database → Create database**.
2. Location: choose a US location (e.g. `nam5 (United States)`). Choose **Start in production mode**. Click **Create**.
3. Open the **Rules** tab. Delete everything in the box, paste the entire contents of [`firestore.rules`](firestore.rules) from this repo, and click **Publish**.

## 5. Make yourself the admin

1. Open the GitHub Pages site and **sign in** (either way).
2. Back in Firebase: **Authentication → Users**. Find your email and copy its **User UID** (hover the row; there’s a copy button).
3. **Firestore Database → Data → + Start collection**.
   - Collection ID: `admins` → **Next**
   - Document ID: paste your **User UID**
   - Add a field: name `note`, type `string`, value `owner`
   - **Save**
4. Reload the site. The top-right button should say **“[your name] · Teacher”**, and *My account* should say **Admin**. Open the **Teacher panel** from there.

That’s it. Post the GitHub Pages link in Google Classroom.

---

## Everyday use

- **Approving teachers:** Teacher panel → *Teacher accounts (admin)* → **Approve** or **Deny**. A teacher must verify their email before they can request access (Google sign-ins count as verified). Requests from emails that look like student accounts are flagged ⚠.
- **Student emails:** an email with numbers in it (like a graduation year or ID, `27jsmith@…`) or a “student” domain (`@students.yourschool.org`) is treated as a student account: it doesn’t get a “Request teacher access” button. To turn that off, set `studentEmailHints: false` in `src/firebase-config.js`.
- **Classes:** in the Teacher panel, type a class name under **My classes** and click **Create class**. Give students the code shown (the **Copy** button copies it). Students go to **My account → My classes**, type the code and click **Join class**; they can join more than one class and leave one anytime. The panel opens on **All my classes**; the **Class** menu shows one class, **All students**, or other teachers’ classes. Deleting a class doesn’t delete any student accounts.
- **Who sees what:** every approved teacher can see every student, not only students in their own classes. Approve only staff you trust with all students’ results.
- **Shared computers:** signing out clears that computer’s progress. If someone practiced before signing in, the site asks whether to add that practice to their account.

## When the security rules change

Updates to the site sometimes add new kinds of records (for example, class codes). When that happens, the site’s `firestore.rules` file changes too, and the new feature won’t work until Firebase has the new version:

1. Open [`firestore.rules`](firestore.rules) in the repo and copy all of it.
2. Firebase → **Firestore Database → Rules** → delete everything in the box → paste → **Publish**.

If students see “The site’s database rules don’t allow that”, this step was missed.

## Optional: only allow your school’s accounts

1. In `src/firebase-config.js`, set `allowedDomains: ['yourschool.org']` (add the student domain too if it’s different).
2. In Firebase → Firestore → **Rules**, follow the “OPTIONAL” comment near the top to add the same domain, then **Publish**.

## Things to know

- **Google sign-in for students under 18:** Google Workspace for Education blocks new apps for students marked under 18 until your IT admin allows them. If students see “Access blocked”, they can use **email + password** instead, or ask IT to allow the app.
- **Verification emails** come from `noreply@<your-project>.firebaseapp.com` and sometimes land in spam.
- **Cost:** free. Firebase’s free plan allows 50,000 reads and 20,000 writes per day, far more than a class uses. Opening the Teacher panel reads each student and quiz once.
- **Student data** (email, name, class, progress, quiz scores and missed questions) lives in your Firebase project. Check your district’s rules on storing student data. To delete a student, remove them in **Authentication → Users** and delete their document in **Firestore → users**.
- **Scores come from the student’s browser.** They show studying and practice; they aren’t a secure test.
