# 🏙️ Urban Voice — Complete Deployment Guide
## From Zero to Live App in ~30 Minutes

---

## STEP 1: Install Node.js (if not installed)

Go to https://nodejs.org → Download the **LTS** version → Install it.

To verify, open your Terminal (Mac/Linux) or Command Prompt (Windows) and run:
```
node --version
```
You should see something like `v20.11.0`

---

## STEP 2: Set Up Firebase (your backend — it's free)

### 2a. Create a Firebase account
- Go to https://console.firebase.google.com
- Sign in with your Google account

### 2b. Create a new project
1. Click **"Add project"**
2. Name it: `urban-voice`
3. Disable Google Analytics (optional)
4. Click **"Create project"**

### 2c. Enable Authentication
1. In left menu → **Authentication** → **Get started**
2. Click **Sign-in method** tab
3. Enable **Google** (easiest) → Save
4. Enable **Phone** → Save
5. Enable **Email/Password** → Save

### 2d. Enable Firestore Database
1. In left menu → **Firestore Database** → **Create database**
2. Choose **"Start in production mode"** → Next
3. Select your region (e.g., `asia-south1` for India) → Enable

### 2e. Enable Storage
1. In left menu → **Storage** → **Get started**
2. Choose **"Start in production mode"** → Next → Done

### 2f. Get your app credentials
1. Click the gear icon ⚙️ → **Project settings**
2. Scroll down to **"Your apps"** → Click the **Web** icon `</>`
3. Register app name: `urban-voice-web` → **Register app**
4. You'll see a `firebaseConfig` object. **Copy it.**

---

## STEP 3: Add your Firebase config to the app

Open the file: `src/firebase.js`

Find the section that says:
```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  ...
}
```

Replace it with the config you copied from Firebase. It looks like:
```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "urban-voice-xxxxx.firebaseapp.com",
  projectId: "urban-voice-xxxxx",
  storageBucket: "urban-voice-xxxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
}
```

**Save the file.**

---

## STEP 4: Install dependencies and run locally

Open Terminal, navigate to the project folder:

```bash
cd urban-voice
npm install
npm run dev
```

Open your browser at: **http://localhost:3000**

Your app is now running locally! 🎉

---

## STEP 5: Deploy to the internet (free hosting)

### 5a. Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 5b. Login to Firebase
```bash
firebase login
```
A browser window will open. Sign in with the same Google account.

### 5c. Connect to your Firebase project
```bash
firebase use --add
```
Select your `urban-voice` project from the list.

### 5d. Build the app
```bash
npm run build
```

### 5e. Deploy security rules + app
```bash
firebase deploy
```

That's it! Your app will be live at:
**https://urban-voice-XXXXX.web.app** 🌐

---

## STEP 6: Set up Firestore Security Rules (important!)

After deploying, go to Firebase Console → Firestore → Rules tab.
The rules from `firestore.rules` should already be deployed.
If not, run: `firebase deploy --only firestore:rules`

---

## STEP 7: Create Firestore Indexes

Firebase needs indexes for fast queries. Deploy them:
```bash
firebase deploy --only firestore:indexes
```

Or when you first run the app, Firebase will show errors in the browser console with direct links to create indexes — just click those links.

---

## Re-deploying after changes

Whenever you make changes:
```bash
npm run build
firebase deploy --only hosting
```

---

## Adding an Admin Panel (to manage reports)

Later you can add admin functionality. For now, go to:
**Firebase Console → Firestore Database**

You can manually:
- Change report `status` from `reported` → `in_progress` → `resolved`
- Add `authorityNote` text to reports
- View all users and their points

---

## Phone Auth Setup (India)

For phone OTP to work:
1. Firebase Console → Authentication → Sign-in method → Phone
2. Go to **App Check** → Register your domain
3. Add your production domain to **Authorized domains** in Authentication settings

---

## Troubleshooting

**"Permission denied" errors:**
→ Check Firestore rules are deployed: `firebase deploy --only firestore:rules`

**"Index required" error in console:**
→ Click the link in the error — it auto-creates the index

**Phone OTP not working on localhost:**
→ Normal! Phone auth requires a real domain. Use Google login for testing locally.

**Build fails:**
→ Run `npm install` again, then `npm run build`

---

## Free Tier Limits (Firebase Spark Plan)

| Feature | Free Limit |
|---------|-----------|
| Firestore reads | 50,000/day |
| Firestore writes | 20,000/day |
| Storage | 5 GB total |
| Hosting bandwidth | 10 GB/month |
| Auth users | Unlimited |

This supports **~5,000–10,000 users** for free. More than enough to launch!

---

## 💰 When you want to scale up

Upgrade to **Blaze plan** (pay-as-you-go):
- Firestore: $0.06 per 100K reads
- Storage: $0.026/GB
- Hosting: $0.15/GB bandwidth

For 50,000 users: estimated ~$5–15/month

---

## Your App URL

After deployment, share this URL:
**https://[your-project-id].web.app**

---

*Built with React + Firebase + Tailwind CSS*
*Urban Voice v3.0 — Citizen-Powered Smart City Platform*
