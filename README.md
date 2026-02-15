# Saylani Campus Portal - Setup Guide

## 1. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new project named **"Saylani Campus Portal"**.
3. **Authentication**:
   - Go to **Build > Authentication**.
   - Click "Get Started" -> "Sign-in method" -> Enable **Email/Password**.
4. **Firestore Database**:
   - Go to **Build > Firestore Database**.
   - Click "Create Database" -> Start in **Test Mode** (for now).
   - Choose a location (e.g., `nam5 (us-central)`).
5. **Storage** (Optional, for images if fully implemented):
   - Go to **Build > Storage** -> "Get Started" -> "Test Mode".

## 2. Connect to Project
1. In Project Overview, click the **Web icon (</>)**.
2. Register the app (e.g., "PortalForSaylani").
3. Copy the `firebaseConfig` object shown.
4. Open `js/firebase.js` in your code.
5. Replace the placeholder config with your actual config.

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

## 3. Firestore Collections Structure
The app uses the following collections. You don't need to create them manually; the code creates them automatically when data is added.

### `lost_found_items`
- `title` (string)
- `description` (string)
- `imageURL` (string)
- `status` (string: "Pending", "Found")
- `userId` (uid)
- `createdAt` (timestamp)

### `complaints`
- `category` (string)
- `description` (string)
- `urgency` (string)
- `status` (string: "Submitted", "In Progress", "Resolved")
- `userId` (uid)
- `createdAt` (timestamp)

### `volunteers`
- `name` (string)
- `event` (string)
- `availability` (string)
- `userId` (uid)
- `createdAt` (timestamp)

## 4. Security Rules (Hackathon / Test Mode)
For the hackathon, you can use these permissive rules. **Do NOT use these in production.**

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

## 5. Deployment
### Option A: VS Code Live Server
1. Right-click `index.html` -> "Open with Live Server".
2. The app will run locally at `http://127.0.0.1:5500`.

### Option B: Firebase Hosting
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Run `firebase login`.
3. Run `firebase init`.
   - Select **Hosting**.
   - Use existing project.
   - Public directory: `.` (Current directory) or move files to `public`.
   - Details: Configure as single-page app? **No**.
4. Run `firebase deploy`.
