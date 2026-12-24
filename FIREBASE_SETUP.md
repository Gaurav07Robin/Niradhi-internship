# Niradhi — Firebase Setup Guide

The app runs in **Preview Mode** (using browser `localStorage` with sample demo certificates) whenever Firebase environment variables are not set. Connect your real Firebase project in ~5 minutes to go live with cloud Auth & Firestore.

## 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g., `niradhi-platform`).
2. Add a **Web App** inside Project Settings and copy the config values.

## 2. Configure Environment Variables
1. Copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Paste your Firebase keys into `.env.local`.
3. Set `NEXT_PUBLIC_ADMIN_EMAILS` to your admin email address(es), e.g.:
   ```env
   NEXT_PUBLIC_ADMIN_EMAILS=founder@niradhi.in,admin@niradhi.in
   ```
4. Restart `npm run dev`.

## 3. Enable Firebase Authentication
1. In Firebase Console, open **Build → Authentication → Sign-in method**.
2. Enable **Email/Password** and **Google**.
3. Sign up once with your admin email so your user document is created in Firestore.

## 4. Enable Cloud Firestore & Deploy Security Rules
1. Open **Build → Firestore Database → Create database**.
2. Choose **Production mode** and select your nearest region (e.g., `asia-south1` Mumbai).
3. Go to **Firestore → Rules** and paste the contents of `firestore.rules` from this repo. Update the admin email inside `isAdmin()` if different from `admin@niradhi.in`, then click **Publish**.

## 5. Promote an Admin User (Optional Extra Step)
Open `users/{your-uid}` in Firestore and set `role` to `"admin"`.

## 6. Updating Company Incorporation Details Later
Once **Zybpyt Pvt. Ltd.** finishes registration, open `src/config/brand.ts` and update:
- `legalStatus` → `"Registered under Companies Act, 2013"`
- `cin` → your official CIN number
- `email`, `phone`, `whatsappNumber`, `websiteUrl`, `signatoryName`

Every footer, Offer Letter PDF, Completion Certificate PDF, and legal page pulls from `src/config/brand.ts` automatically.
