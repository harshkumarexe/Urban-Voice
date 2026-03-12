# 🏙️ Urban Voice — Full Stack App

A civic-tech social platform combining smart city problem reporting with Twitter-like social features.

## 📁 Project Structure
```
urbanvoice/
├── backend/                    ← Node.js + Express API
│   ├── src/
│   │   ├── index.js            ← Server entry point
│   │   ├── models/
│   │   │   ├── User.js         ← User model (auth, credits, badges)
│   │   │   ├── Report.js       ← Report model (issues, upvotes, comments)
│   │   │   └── Notification.js ← Notifications + Redemptions
│   │   ├── controllers/
│   │   │   ├── auth.controller.js     ← OTP login, Google auth, profile
│   │   │   ├── reports.controller.js  ← CRUD, upvote, comment, status
│   │   │   ├── users.controller.js    ← Follow/unfollow, search, leaderboard
│   │   │   └── rewards.controller.js  ← Credits, redemptions
│   │   ├── routes/             ← All API routes
│   │   ├── middleware/
│   │   │   └── auth.middleware.js     ← JWT protect + authorize
│   │   ├── services/
│   │   │   └── notification.service.js ← Firebase FCM + Socket.IO
│   │   └── config/
│   │       └── cloudinary.js   ← Image upload config
│   ├── .env.example            ← Environment variables template
│   ├── Dockerfile              ← For Docker deployment
│   └── package.json
│
├── mobile/                     ← React Native App
│   ├── App.js                  ← Navigation + Socket.IO setup
│   ├── src/
│   │   ├── screens/
│   │   │   ├── LoginScreen.js   ← Phone OTP + Google auth
│   │   │   ├── HomeScreen.js    ← Feed with tabs, SOS bar, civic chips
│   │   │   ├── ReportScreen.js  ← File upload, geo, categories
│   │   │   └── ExtraScreens.js  ← Rewards, Notifications, SOS
│   │   ├── services/
│   │   │   └── api.js          ← All API calls (AuthAPI, ReportsAPI, etc.)
│   │   ├── store/
│   │   │   └── index.js        ← Zustand global state
│   │   └── utils/
│   │       └── theme.js        ← Colors, fonts, shared styles
│   └── package.json
│
└── docs/
    └── DEPLOYMENT_GUIDE.md     ← Complete step-by-step setup guide
```

## 🚀 Quick Start
```bash
# Backend
cd backend
cp .env.example .env   # Fill in your credentials
npm install
npm run dev            # http://localhost:5000

# Mobile
cd mobile
npm install
npx react-native start
npx react-native run-android
```

## 🛠️ Tech Stack
| Layer | Technology |
|-------|-----------|
| Mobile App | React Native (iOS + Android) |
| State Management | Zustand |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + Twilio OTP + Google OAuth |
| Image Upload | Cloudinary |
| Push Notifications | Firebase FCM |
| Real-time | Socket.IO |
| Hosting | Render (free tier) |

## 📡 API Endpoints
```
POST   /api/auth/send-otp          → Send OTP to phone
POST   /api/auth/verify-otp        → Verify OTP, get JWT
GET    /api/auth/me                 → Current user
PUT    /api/auth/profile            → Update profile + avatar

GET    /api/feed?tab=for-you        → Home feed (4 tab modes)
GET    /api/reports                 → All reports (filterable)
POST   /api/reports                 → Create report + image upload
PUT    /api/reports/:id/upvote      → Toggle upvote
POST   /api/reports/:id/comments    → Add comment
PUT    /api/reports/:id/status      → Update status (authority only)
GET    /api/reports/track/:id       → Track by tracking ID

GET    /api/users/leaderboard       → Leaderboard by city
PUT    /api/users/:id/follow        → Follow/unfollow user

GET    /api/rewards                 → Available rewards + credits
POST   /api/rewards/redeem          → Redeem reward for coupon

GET    /api/notifications           → Get all notifications
PUT    /api/notifications/read-all  → Mark all read
```

## 📖 Read the Deployment Guide
See `docs/DEPLOYMENT_GUIDE.md` for complete step-by-step instructions.
