# Platinum Vault

Static site (GitHub Pages) + Firebase Auth (Google) + Firestore.

## 1. Firebase
1. console.firebase.google.com → create project → add a **Web app** → copy the config into `firebase-config.js`.
2. **Authentication → Sign-in method → Google → Enable.**
3. **Authentication → Settings → Authorized domains → add `YOUR-USERNAME.github.io`.**
4. **Firestore Database → Create database**, then set these rules so each user only sees their own data:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
(The Firebase web config is safe to be public; these rules are what protect your data.)

## 2. GitHub Pages
1. Create a repo, upload all files in this folder to the root.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Visit `https://YOUR-USERNAME.github.io/REPO-NAME/`.
