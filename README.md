# ⚡ NEXO — Meet. Chat. Next.

> An anonymous, high-speed real-time random social chat platform where people can instantly connect with strangers online, chat privately, skip to the next person with one tap, and build lasting friendships.

![NEXO Brand](client/public/logo.png)

---

## 🌟 Overview & Philosophy

**NEXO** (*NEK-so*) represents modern connection and human discovery. Built mobile-first with a clean, friendly, and premium aesthetic, NEXO delivers an instant, friction-free social experience:

- **100% Anonymous by Default:** No emails, passwords, phone numbers, or public profiles required. Every user gets a friendly public anonymous identity (e.g. `Anonymous #4821`).
- **One-Tap Matchmaking:** Users enter a Redis-powered matchmaking queue to meet someone online instantly.
- **Strictly Ephemeral Random Chats:** Random conversations live only in temporary memory and are **never saved to the database**.
- **Meet. Chat. Next:** Pressing **NEXT PERSON** immediately terminates the temporary room, clears chat history, and pairs you with another stranger.
- **Friendship & Persistent Conversations:** If both parties click "Add Friend", a permanent friend relationship is created in **Supabase PostgreSQL** where persistent messaging is stored securely.
- **Safety & Moderation Ready:** Integrated Block, Report, and privacy systems guarantee you will never be matched with a blocked user.

---

## 🎨 Brand & Design System

- **Primary Color:** Deep Violet (`#5B1B66`)
- **Secondary Color:** Electric Violet (`#8B3FA3`)
- **Accent:** Soft Lavender (`#EEDCF5`)
- **Highlight:** Fresh Mint (`#20C997`)
- **Light Theme Background:** `#FAF8FC`
- **Dark Theme Background:** `#0F0B12`
- **Dark Theme Cards:** `#18121C`
- **Typography:** `Inter` & `Plus Jakarta Sans`
- **Avatars:** 12 diverse illustrated vector avatars (no creepy AI faces or photo requirements).

---

## 🚀 Tech Stack

### Frontend:
- **Framework:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS with custom NEXO design tokens & responsive safe-area support
- **State Management:** Zustand
- **Icons:** Lucide React
- **Validation:** Zod
- **Real-Time Client:** Socket.IO Client
- **Authentication:** Firebase Client SDK (Anonymous Auth)

### Backend:
- **Runtime:** Node.js, TypeScript, Express.js
- **Real-Time:** Socket.IO
- **Matchmaking & Queue:** Redis (ioredis) with automatic in-memory queue fallback
- **Database:** Supabase PostgreSQL (`@supabase/supabase-js`, `pg` pool)
- **Security:** Helmet, CORS, Express Rate Limit, Firebase Admin Token Verification, Zod schemas

---

## 📱 Implemented Pages & Screens (All 21 Requirements)

1. **Splash Screen:** Minimal animated NEXO logo, brand tagline, background anonymous auth.
2. **Onboarding (3 screens):** "Meet New People", "Chat Freely", "Next Whenever" with indicator dots and Skip/Get Started.
3. **Home Page:** Live community online badge (e.g. `2,438 people online`), "Start Random Chat" primary action, "My Friends" secondary action, orbiting avatars illustration.
4. **Random Chat Matching:** Pulsing radar animation, Redis queue connection, Cancel action.
5. **Random Chat:** Real-time ephemeral message stream, typing indicator, stranger profile preview, prominent **NEXT PERSON** action bar.
6. **User Profile Preview:** Stranger bottom sheet / modal with avatar, anonymous number, bio, and interest tags.
7. **Friend Request Modal:** Friendly confirmation dialog to connect permanently.
8. **My Friends:** Dual-tab interface ("Friends" with online indicators and "Requests" with Accept/Decline).
9. **Friend Chat:** Persistent message stream backed by Supabase PostgreSQL (no skip button).
10. **Chats List:** Searchable persistent conversations with unread badges, timestamps, and last message previews.
11. **Edit Profile:** Avatar selector grid (12 vector characters), anonymous name, bio, and interest tag toggles.
12. **Settings:** Grouped cards for Appearance (Light/Dark/System), Account, Notifications, Privacy, Language, and Safety.
13. **Notifications:** Real-time notifications for friend requests, acceptances, and messages.
14. **Privacy:** Clear privacy guarantees (no location sharing, private Firebase UID, ephemeral random chats).
15. **Blocked Users:** Blocked list with instant unblock capabilities.
16. **Report User Modal:** Structured moderation reporting (Inappropriate content, Harassment, Spam, Scam, Fake profile, Other).
17. **Leave Chat Modal:** Confirmation dialog with options to "Leave Chat" or "Find Another Stranger".
18. **Empty States:** Custom illustrated empty states for friends, chats, requests, and search results.
19. **Loading States:** Modern glowing purple spinners and skeleton pulses.
20. **Error States:** Network alert banners and disconnected partner notices.
21. **404 Page:** Custom error page with compass illustration and "Back to Home" navigation.

---

## 🛠️ Project Structure

```
NEXO/
├── client/                     # Vite + React + TypeScript Frontend
│   ├── src/
│   │   ├── components/         # Chat, common, layout, modal components
│   │   ├── lib/                # Firebase, Socket.IO, API client, avatars
│   │   ├── pages/              # 21 screens and application views
│   │   ├── store/              # Zustand stores (Auth, Chat, Friends, Theme)
│   │   ├── App.tsx             # Root router and view orchestrator
│   │   └── main.tsx            # DOM root
│   ├── public/                 # Static assets & logo.png
│   ├── tailwind.config.js      # NEXO color palette & border radiuses
│   └── package.json
│
├── server/                     # Express + Socket.IO + Redis + Supabase Backend
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   ├── controllers/        # REST route controllers
│   │   ├── database/           # Supabase client, migrations, SQL schema
│   │   ├── matchmaking/        # Redis matchmaking queue engine
│   │   ├── middleware/         # Auth verification, rate limiting
│   │   ├── routes/             # Profile, friends, chats, safety, notifications
│   │   ├── socket/             # Socket.IO handlers for random & friend chats
│   │   └── server.ts           # Server entrypoint
│   └── package.json
│
├── shared/                     # Shared TypeScript types & Socket event contracts
│   └── types/index.ts
├── .env.example
├── README.md
└── package.json
```

---

## ⚙️ Local Development Setup

### 1. Clone & Install
```bash
# Clone the repository
git clone <your-repo-url>
cd NEXO

# Install all dependencies (root, client, server)
npm run install:all
```

### 2. Configure Environment Variables

The project includes pre-configured environment files pointing to the active Supabase PostgreSQL database and Firebase project:

**`client/.env`:**
```env
VITE_FIREBASE_API_KEY=AIzaSyAR-ZVlDEO8bEHvqhk03YrVP_m9q5LbGiU
VITE_FIREBASE_AUTH_DOMAIN=nexo-join.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=nexo-join
VITE_FIREBASE_STORAGE_BUCKET=nexo-join.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=210251457419
VITE_FIREBASE_APP_ID=1:210251457419:web:4f22a270c1a4fa9dca458e
VITE_API_URL=http://localhost:5000
```

**`server/.env`:**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://uutpdwhpfvprpquxghja.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_publishable_Nymh007FHcGTnYwrLgNyUg_wJLSh4FS
DATABASE_URL=postgresql://postgres:CMMANI%4002cm@db.uutpdwhpfvprpquxghja.supabase.co:5432/postgres
FIREBASE_PROJECT_ID=nexo-join
```

### 3. Run Database Migrations (Already executed on Supabase)
```bash
npm --prefix server run migrate
# or: npx tsx server/src/database/migrate.ts
```

### 4. Start Development Servers
```bash
# Concurrently starts both server (port 5000) and client (port 5173)
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

---

## 🌐 Production Deployment Guide

### Deploy Frontend to Vercel
1. Push this repository to your GitHub account.
2. Go to [Vercel Dashboard](https://vercel.com/) and click **New Project**.
3. Import the repository.
4. Set:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Add Environment Variables:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_API_URL` (Set to your Render backend URL, e.g. `https://nexo-backend.onrender.com`)
6. Click **Deploy**.

### Deploy Backend to Render
1. Go to [Render Dashboard](https://render.com/) and click **New + -> Web Service**.
2. Connect your GitHub repository.
3. Set:
   - **Root Directory:** `server`
   - **Environment:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
4. Add Environment Variables:
   - `PORT`: `5000`
   - `NODE_ENV`: `production`
   - `CLIENT_URL`: `https://your-nexo-frontend.vercel.app`
   - `DATABASE_URL`: `postgresql://postgres:CMMANI%4002cm@db.uutpdwhpfvprpquxghja.supabase.co:5432/postgres`
   - `SUPABASE_URL`: `https://uutpdwhpfvprpquxghja.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY`: `sb_publishable_Nymh007FHcGTnYwrLgNyUg_wJLSh4FS`
   - `FIREBASE_PROJECT_ID`: `nexo-join`
   - `REDIS_URL`: (Optional Redis instance URL, e.g. from Render Redis or Upstash)
5. Click **Create Web Service**.

---

## 🔒 Security & Data Integrity Highlights

- **Ephemeral Random Messages:** Random chat rooms and their messages live only in memory while the room is open. Socket rooms are destroyed on `NEXT PERSON` or disconnection, guaranteeing privacy.
- **Persistent Message Scoping:** Only accepted friends with verified friendships in Supabase can exchange and store persistent messages.
- **Rate Limiting:** Protects endpoints against spamming and brute-force actions.
- **Block Check:** Matchmaker automatically checks `blocked_users` relationships before pairing strangers.

---

## 📄 License
MIT © NEXO. All rights reserved.
