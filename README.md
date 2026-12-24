# OwnSphere

OwnSphere is a mini social post application where users can create an
account, sign in, view a feed, and interact with posts.

## Features

-   User registration and login
-   Email OTP verification
-   JWT-based authentication using HTTP-only cookies
-   View a paginated feed of posts
-   Create posts with text, an image, or both
-   Like and unlike posts
-   Add comments to posts
-   Delete your own posts
-   Emoji picker to insert emojis directly into post content
-   Light and dark theme toggle
-   Responsive, mobile-first interface

## Tech Stack

**Frontend**
- React.js
- Vite
- React Router
- Axios
- CSS
- emoji-picker-react

**Backend**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT and bcryptjs
- Multer and Cloudinary for image uploads
- Resend for OTP emails

## Project Structure

``` text
OwnSphere/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
└── backend/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── tests/
    ├── utils/
    ├── app.js
    └── server.js
```

## Getting Started

### Prerequisites

-   Node.js and npm
-   MongoDB database
-   Cloudinary account (for image uploads)
-   Resend account/API key (for OTP emails)

### 1. Clone the repository

``` bash
git clone <repository-url>
cd OwnSphere
```

### 2. Install dependencies

Install frontend dependencies:

``` bash
cd frontend
npm install
```

Install backend dependencies in a separate terminal:

``` bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` directory and add the
configuration required by the backend:

``` env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RESEND_API_KEY=your_resend_api_key
```

Add the Cloudinary credentials required by the backend image-upload
configuration. Use the exact variable names expected by
`backend/config/cloudinary.js`.

Do not commit `.env` files or expose secret keys.

### 4. Run the application

Start the backend using the development script configured in
`backend/package.json`:

``` bash
cd backend
npm run dev
```

Start the frontend in another terminal:

``` bash
cd frontend
npm run dev
```

The frontend development server runs on Vite's local URL (usually
`http://localhost:5173`), and the backend runs on port `5000`.

## Deployment

- **Frontend:** https://ownsphere.onrender.com
- **Backend API:** https://ownsphere-backend.onrender.com/api
- **Database:** MongoDB Atlas

The frontend and backend are deployed as separate services.

## API Overview

Base URL: `http://localhost:5000/api`

### Authentication

  Method   Endpoint             Description
  -------- -------------------- ------------------------------------
  POST     `/auth/signup`       Register a user
  POST     `/auth/login`        Log in
  POST     `/auth/logout`       Log out
  GET      `/auth/me`           Get the current authenticated user
  POST     `/auth/send-otp`     Send an email verification OTP
  POST     `/auth/verify-otp`   Verify the OTP

### Posts

  Method   Endpoint                    Description
  -------- --------------------------- ------------------------
  GET      `/posts`                    Get the paginated feed
  GET      `/posts/:postId`            Get an individual post
  POST     `/posts`                    Create a post
  POST     `/posts/:postId/like`       Like or unlike a post
  POST     `/posts/:postId/comments`   Add a comment

Protected endpoints require the user's authentication cookie.

## Notes

-   Passwords are hashed before being stored.
-   Authentication uses an HTTP-only JWT cookie; the frontend sends
    requests with credentials enabled.
-   OTP email delivery currently uses Resend's testing setup, which may
    restrict delivery to verified recipient addresses. Configure an
    appropriate production sender before public deployment.
-   Keep backend secrets in environment variables.

## Testing

Backend tests are located in `backend/tests/`. Run the test command
defined in `backend/package.json`.

## Current Status

OwnSphere's core features have been implemented, and the frontend and
backend are deployed separately on Render. The application continues
to be tested and refined.
