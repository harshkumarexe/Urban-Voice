# 🏙️ Urban Voice — Complete Deployment Guide
**No backend experience needed. Follow these steps exactly.**

---

## 📋 OVERVIEW
You'll set up 4 free services:
1. **MongoDB Atlas** — Database (free forever)
2. **Cloudinary** — Image storage (free tier)
3. **Twilio** — OTP SMS (free trial $15 credit)
4. **Render** — Backend hosting (free tier)

Then deploy the React Native mobile app.

---

## STEP 1 — Set Up MongoDB Atlas (Database)
**Time: 5 minutes**

1. Go to https://cloud.mongodb.com → Sign up free
2. Click **"Build a Database"** → Choose **FREE M0 tier**
3. Select region closest to India (Singapore)
4. Set **username** and **password** (save these!)
5. Add IP: `0.0.0.0/0` (allow all — fine for now)
6. Click **Connect** → **Connect your application**
7. Copy the connection string. It looks like:
   ```
   mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/urbanvoice
   ```
8. Paste this as `MONGODB_URI` in your `.env`

---

## STEP 2 — Set Up Cloudinary (Images)
**Time: 3 minutes**

1. Go to https://cloudinary.com → Sign up free
2. Go to **Dashboard**
3. Copy:
   - **Cloud name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`

---

## STEP 3 — Set Up Twilio (OTP SMS)
**Time: 5 minutes**

1. Go to https://www.twilio.com → Sign up free ($15 trial credit)
2. Verify your phone number
3. Go to **Console Dashboard**:
   - **Account SID** → `TWILIO_ACCOUNT_SID`
   - **Auth Token** → `TWILIO_AUTH_TOKEN`
4. Go to **Phone Numbers** → **Buy a number** (free with trial)
   - Copy it → `TWILIO_PHONE_NUMBER`

> **💡 Dev Tip:** In development mode, OTP is printed to server console.
> You don't need Twilio working locally!

---

## STEP 4 — Set Up Firebase (Push Notifications)
**Time: 10 minutes**

1. Go to https://console.firebase.google.com → Create project → "urbanvoice"
2. Go to **Project Settings** → **Service Accounts**
3. Click **Generate new private key** → Download JSON file
4. Open the JSON file and copy:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `private_key` → `FIREBASE_PRIVATE_KEY`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`

---

## STEP 5 — Create Your .env File
**In `/backend/` folder, create a file named `.env`:**

```bash
# Copy from .env.example and fill in your values:
cp .env.example .env
# Then edit .env with your actual values
```

Your `.env` should look like:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://rahul:mypassword@cluster0.abcde.mongodb.net/urbanvoice
JWT_SECRET=my_super_secret_key_that_is_at_least_32_characters_long
TWILIO_ACCOUNT_SID=ACxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxx
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
CLOUDINARY_CLOUD_NAME=my_cloud
CLOUDINARY_API_KEY=123456789
CLOUDINARY_API_SECRET=my_secret
FIREBASE_PROJECT_ID=urbanvoice-12345
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@urbanvoice.iam.gserviceaccount.com
```

---

## STEP 6 — Run Backend Locally
**Time: 2 minutes**

```bash
# Install Node.js from https://nodejs.org (LTS version)
# Then in terminal:

cd urbanvoice/backend
npm install
npm run dev    # Starts on http://localhost:5000

# You should see:
# ✅ MongoDB connected
# 🚀 Urban Voice server running on port 5000
```

**Test it works:**
```bash
curl http://localhost:5000/health
# Should return: {"status":"OK","version":"1.0.0",...}
```

---

## STEP 7 — Deploy Backend to Render (Free Hosting)
**Time: 10 minutes**

1. Push your code to GitHub:
   ```bash
   cd urbanvoice
   git init
   git add .
   git commit -m "Urban Voice v1.0"
   # Create repo at github.com → copy repo URL
   git remote add origin YOUR_GITHUB_URL
   git push -u origin main
   ```

2. Go to https://render.com → Sign up free

3. Click **New** → **Web Service** → Connect your GitHub repo

4. Settings:
   - **Name:** `urbanvoice-api`
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node src/index.js`
   - **Plan:** Free

5. Click **Environment** → Add all your `.env` variables

6. Click **Deploy** — Wait ~3 minutes

7. Your API URL will be: `https://urbanvoice-api.onrender.com`

---

## STEP 8 — Set Up React Native App
**Time: 15 minutes**

### Install React Native tools:
```bash
# Install Node.js from https://nodejs.org

# Install React Native CLI
npm install -g react-native-cli

# For Android: Install Android Studio from https://developer.android.com/studio
# During install, check: Android SDK, Android SDK Platform, Android Virtual Device

# For iOS (Mac only): Install Xcode from App Store
```

### Configure the app:
1. Open `mobile/src/services/api.js`
2. Change `BASE_URL` production value to your Render URL:
   ```javascript
   : 'https://urbanvoice-api.onrender.com/api';
   ```

### Run on Android:
```bash
cd urbanvoice/mobile
npm install

# Start Android emulator OR connect physical device with USB debugging

npx react-native start          # Terminal 1
npx react-native run-android    # Terminal 2
```

### Run on iOS (Mac only):
```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

---

## STEP 9 — Add Google Maps (for Map screen)
1. Get API key at https://console.cloud.google.com
2. Enable **Maps SDK for Android/iOS**
3. Add to `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <meta-data android:name="com.google.android.geo.API_KEY"
              android:value="YOUR_GOOGLE_MAPS_KEY"/>
   ```

---

## STEP 10 — Build for Production
### Android APK:
```bash
cd android
./gradlew assembleRelease
# APK will be at: android/app/build/outputs/apk/release/app-release.apk
```

### Publish to Play Store:
1. Create developer account at https://play.google.com/console ($25 one-time)
2. Upload your APK/AAB
3. Fill in store listing details
4. Submit for review (~3 days)

---

## 🔧 COMMON ISSUES & FIXES

| Problem | Fix |
|---------|-----|
| MongoDB connection fails | Check your IP whitelist and credentials |
| OTP not received | In dev mode, check server console for OTP |
| Image upload fails | Verify Cloudinary credentials in .env |
| App can't connect to backend | Check BASE_URL in api.js matches your server |
| Android build fails | Run `cd android && ./gradlew clean` then retry |

---

## 💰 COST SUMMARY (All Free to Start!)

| Service | Free Tier | Paid if you scale |
|---------|-----------|-------------------|
| MongoDB Atlas | 512MB storage | $9/month for 2GB |
| Cloudinary | 25GB storage | $89/month |
| Twilio | $15 trial credit | ~₹0.50/OTP |
| Render | 750 hrs/month | $7/month (always on) |
| Google Maps | $200 credit/month | Pay per use after |

**You can launch with ₹0/month for first 3–6 months!**

---

## 📞 SUPPORT
If you get stuck on any step, the error message will tell you exactly what's wrong.
Common resources:
- React Native docs: https://reactnative.dev/docs/getting-started
- MongoDB Atlas docs: https://docs.atlas.mongodb.com
- Render docs: https://docs.render.com
