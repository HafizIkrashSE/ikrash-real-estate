# Ikrash Real Estate

A modern, full-stack real estate marketplace designed to make property discovery and management simple. Users can explore properties, search and filter listings, create their own property listings, and manage their accounts through a responsive web interface.

**Live Demo:** https://ikrash-real-estate.vercel.app/  
**GitHub Repository:** https://github.com/HafizIkrashSE/ikrash-real-estate

---

## Screenshots

Screenshots of the application:

### Homepage
<img width="950" height="500" alt="homepage 1" src="https://github.com/user-attachments/assets/22c08882-73f5-419e-8c16-78c3f03e32bb" />


### Property Search
<img width="944" height="503" alt="properties 2" src="https://github.com/user-attachments/assets/15f097ec-e87b-44ce-9f46-b578bc1ff247" />


### Property Details
<img width="949" height="493" alt="property search 3" src="https://github.com/user-attachments/assets/341110fa-2fab-4fe2-8b3b-67b88cc69f5b" />


### Sign In
<img width="950" height="498" alt="signup 4" src="https://github.com/user-attachments/assets/b0444616-f715-4ee7-b216-de9f2975aac1" />


### User Profile
<img width="946" height="495" alt="profile 5" src="https://github.com/user-attachments/assets/1076ab6d-cf33-42c8-9047-10f130169518" />


### Create Property Listing
<img width="950" height="500" alt="createlisting 6" src="https://github.com/user-attachments/assets/8bfab9bf-c910-4da1-b0ec-b6b018aec1e4" />


---

## Key Features

- **User Authentication:** Register and sign in using email/password or Google authentication.
- **User Profiles:** Update account information and upload profile pictures.
- **Property Management:** Create, edit, and delete property listings.
- **Property Search:** Search and filter properties based on relevant criteria.
- **Property Details:** View detailed property information, images, and contact options.
- **Image Uploads:** Upload property and profile images using Cloudinary.
- **Protected Routes:** Restrict account and listing management features to authenticated users.
- **Responsive Design:** Optimized interface for desktop, tablet, and mobile devices.
- **State Management:** Manage application state using Redux.
- **Database Integration:** Store user and property information in MongoDB Atlas.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| State Management | Redux Toolkit |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | Firebase Authentication, Firebase Admin |
| Image Storage | Cloudinary |
| Deployment | Vercel |
| Development Tools | Git, GitHub, Postman |

## Project Structure

```text
ikrash-real-estate/
├── api/
│   └── index.js
├── client/
│   ├── public/
│   └── src/
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── utils/
├── .env.example
├── .gitignore
├── package.json
└── vercel.json
```

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js 20.19 or newer
- npm
- MongoDB Atlas account
- Firebase project
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/HafizIkrashSE/ikrash-real-estate.git
```

### 2. Navigate to the Project

```bash
cd ikrash-real-estate
```

### 3. Install Dependencies

```bash
npm install
npm install --prefix client
```

### 4. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Create another `.env` file inside the `client` directory using `client/.env.example`.

Configure the required values for:

- MongoDB connection
- JWT authentication
- Firebase Web and Admin configuration
- Cloudinary credentials and upload presets

Keep all private credentials and environment files out of version control. Never expose Firebase Admin private keys or Cloudinary API secrets in frontend variables.

### 5. Start the Backend

From the project root:

```bash
npm run dev
```

### 6. Start the Frontend

Open a second terminal:

```bash
npm run dev --prefix client
```

Open the local Vite URL, usually:

```text
http://localhost:5173
```

The Vite development server forwards API requests to the Express backend running on port 3000.

## Build

To create a production build:

```bash
npm run build
```

## Deployment

The application is configured for a combined Vercel deployment using `vercel.json` and `api/index.js`.

To deploy your own instance:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required backend and frontend environment variables in Vercel.
4. Configure MongoDB Atlas network access.
5. Deploy the application.

## Security Notes

- Never commit `.env` files or service-account credentials.
- Keep Firebase Admin private keys on the backend only.
- Keep Cloudinary API secrets on the backend only.
- Use appropriate API key restrictions and secure environment variables.

## Author

**Hafiz Ikrash Riaz**

GitHub: [@HafizIkrashSE](https://github.com/HafizIkrashSE)

LinkedIn: [Hafiz Ikrash Riaz](https://www.linkedin.com/in/hafiz-ikrash-riaz-114899335/)

---

*Ikrash Real Estate — A full-stack web development project built with React, Express, MongoDB, Firebase, and Cloudinary.*
