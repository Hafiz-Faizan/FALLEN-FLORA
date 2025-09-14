# Fallen Flora Backend

This is the backend API for the Fallen Flora plant identification application.

## Features

- User authentication (signup, login, email verification)
- Password reset functionality
- Role-based access control (regular users, botanists, admins)

## Prerequisites

- Node.js (v14 or later)
- MongoDB (local or Atlas)
- Email account for sending verification emails

## Setup

1. Clone the repository and navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file based on the `.env.example` file and fill in your configuration:

```
# Server Configuration
PORT=5000

# MongoDB Configuration
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/fallen_flora

# JWT Secret for Authentication
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# Email Configuration (for nodemailer)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=your_email@gmail.com

# Frontend URL for email links
FRONTEND_URL=http://localhost:3000
```

4. Start the development server:

```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-email` - Verify email with token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/resend-verification` - Resend verification email
- `GET /api/auth/me` - Get current user data (requires authentication)

## Email Configuration

For sending emails, you'll need to set up:

1. If using Gmail:
   - Enable 2-Step Verification in your Google account
   - Generate an App Password (16 characters with no spaces)
   - Use this App Password in the EMAIL_PASS environment variable

2. For other email providers:
   - Set the EMAIL_SERVICE to your provider (e.g., 'hotmail', 'yahoo', etc.)
   - Use your regular password or follow provider-specific instructions

## Database Setup

The application uses MongoDB as its database. You can use:

1. MongoDB Atlas (cloud-hosted):
   - Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Set up a cluster and get your connection string
   - Add it to your .env file as MONGODB_URI

2. Local MongoDB:
   - Install MongoDB on your machine
   - Use the connection string format: `mongodb://localhost:27017/fallen_flora`

## Development

- Use `npm run dev` to start the server in development mode with auto-reload
- Use `npm start` for production 