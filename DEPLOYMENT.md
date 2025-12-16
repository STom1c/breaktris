# 🚀 Deployment Guide

This project is configured for **Firebase Hosting**.

## Prerequisites
*   Node.js installed.
*   Firebase CLI installed: `npm install -g firebase-tools`.
*   A Firebase Project created at [console.firebase.google.com](https://console.firebase.google.com).

## 1. Initial Setup
If you haven't linked the project yet:

1.  **Login**:
    ```bash
    firebase login
    ```
2.  **Link Project**:
    ```bash
    firebase use --add
    # Select your project (e.g., breaktris-78860)
    ```

## 2. Configuration
Ensure your `firebase.json` looks like this (serving the `dist` folder):

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [ ... ],
    "rewrites": [ { "source": "**", "destination": "/index.html" } ]
  }
}
```

## 3. Deploying
To deploy a new version manually:

```bash
# 1. Build the project (Vite)
npm run build

# 2. Deploy to Firebase
firebase deploy
```

## 4. Automatic Deployment (GitHub Actions)
The project includes a GitHub Action (`.github/workflows/firebase-hosting-merge.yml`) that automatically deploys when you push to the `master` branch.

To set this up for a new repo:
1.  Run `firebase init hosting:github`.
2.  Follow the prompts to authorize GitHub and select your repository (`User/Repo`).
3.  This will create the necessary `FIREBASE_SERVICE_ACCOUNT` secrets in your repository.
