# AgriHUB-LK — User Management Only

This cleaned version keeps only the authentication and user-management parts of the original project.

## Kept Modules

### Backend
- Authentication API
  - Register
  - Login
  - Email OTP verification
  - Forgot password / reset password
  - Admin-only user list
  - Admin-only user delete
- User profile API
  - Get own profile
  - Update own profile
  - Delete own profile
  - Logo upload/update/remove for roles that use logos
- Role-based protection middleware
- User role models
  - User
  - Farmer
  - Distributor
  - Transporter
  - Admin

### Frontend
- Home page
- Login
- Register
- Verify email
- Forgot password
- Reset password
- User dashboard
- Profile page
- Admin dashboard
- Admin user management page

## Removed Modules

Products, orders, vehicles, trips, reviews, chat/messages, payments, notifications, AI/data utilities, and their routes/models/pages were removed.

## Backend Setup

```bash
cd backend
npm install
npm start
```

Create `backend/.env` using this template:

```env
PORT=3000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_app_password
EMAIL_FROM=AgriHUB-LK <your_email@example.com>

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Optional `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

## Verification Done

- Frontend production build tested with `npm run build`.
- Backend JavaScript syntax checked with `node --check`.
