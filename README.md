# Ikrash Real Estate

A property marketplace built with React, Vite, Redux, Express, MongoDB Atlas, Firebase Authentication, and Cloudinary. The existing React application and Express API are configured for a combined Vercel deployment.

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB Atlas, Firebase, and Cloudinary accounts for the related features

## Configure environment variables

1. Copy the root `.env.example` to `.env` and set the MongoDB connection string, a strong JWT secret, Firebase Admin service account values, and Cloudinary credentials.
2. Copy `client/.env.example` to `client/.env` and set `VITE_FIREBASE_API_KEY` from the Firebase web app configuration.
3. Add the local development URL to Firebase Authentication's authorized domains. Restrict the web API key in Firebase Console.

Keep `.env` files and service-account credentials private. Firebase Admin private keys belong only in the backend environment. If a service-account key has been exposed, revoke it in Google Cloud Console and issue a replacement; deleting a local copy does not revoke it.

## Install and run

From the project root:

```bash
npm install
npm install --prefix client
npm run dev
```

In a second terminal:

```bash
npm run dev --prefix client
```

Open the Vite URL printed by the client command (usually `http://localhost:5173`). Vite forwards `/api` requests to the Express server at port 3000. The API health endpoint is `http://localhost:3000/api/health`.

## Build and deployment

Run `npm run build` at the root to build the client. The `vercel.json` and `api/index.js` files configure the current combined Vercel deployment. Set the root environment variables in Vercel project settings; set the Firebase web key as the client build environment variable. Configure MongoDB Atlas network access for the deployment.

## Features

- Email/password and Google sign-in, protected routes, and profile management
- Property listing creation, editing, deletion, search, filters, and detail pages
- Cloudinary image upload and removal
- Responsive layout, persistent light/dark mode, and page scroll controls
- Redux state management and MongoDB persistence
